"""Login/refresh/logout/me. See docs/SECURITY.md#authentication.

Access token: short-lived, returned in the JSON body (kept in memory client-side).
Refresh token: longer-lived, set as an httpOnly/secure/SameSite=strict cookie —
never readable by JS, mitigating XSS token theft.
"""
from datetime import datetime, timezone

from fastapi import APIRouter, Response, status
from sqlalchemy import select

from app.core.config import settings
from app.core.exceptions import AppError
from app.core.rate_limit import limiter
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    verify_password,
)
from app.api.v1.deps import CurrentAdmin, DbSession
from app.models.admin_user import AdminUser
from app.schemas.auth import AdminUserOut, LoginRequest, TokenResponse
from fastapi import Request

router = APIRouter(prefix="/auth", tags=["auth"])

REFRESH_COOKIE_NAME = "portfolio_refresh_token"


def _set_refresh_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.is_production,
        samesite="strict",
        max_age=settings.jwt_refresh_token_expire_days * 24 * 3600,
        path="/api/v1/auth",
    )


@router.post("/login", response_model=TokenResponse)
@limiter.limit("5/minute")
async def login(request: Request, payload: LoginRequest, db: DbSession, response: Response):
    result = await db.execute(select(AdminUser).where(AdminUser.email == payload.email.lower()))
    user = result.scalar_one_or_none()

    if user is None or not user.is_active or not verify_password(payload.password, user.password_hash):
        # Same error for "no such user" and "wrong password" — don't leak which.
        raise AppError("INVALID_CREDENTIALS", "Invalid email or password", status_code=401)

    user.last_login_at = datetime.now(timezone.utc)
    await db.commit()

    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    _set_refresh_cookie(response, refresh_token)

    return TokenResponse(
        access_token=access_token,
        expires_in=settings.jwt_access_token_expire_minutes * 60,
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(request: Request, db: DbSession, response: Response):
    token = request.cookies.get(REFRESH_COOKIE_NAME)
    if not token:
        raise AppError("UNAUTHENTICATED", "No refresh token", status_code=401)

    payload = decode_token(token)
    if payload is None or payload.get("type") != "refresh":
        raise AppError("UNAUTHENTICATED", "Invalid or expired refresh token", status_code=401)

    import uuid as _uuid

    user = await db.get(AdminUser, _uuid.UUID(payload["sub"]))
    if user is None or not user.is_active:
        raise AppError("UNAUTHENTICATED", "User not found or inactive", status_code=401)

    new_access = create_access_token(user.id)
    new_refresh = create_refresh_token(user.id)
    _set_refresh_cookie(response, new_refresh)

    return TokenResponse(access_token=new_access, expires_in=settings.jwt_access_token_expire_minutes * 60)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response):
    response.delete_cookie(REFRESH_COOKIE_NAME, path="/api/v1/auth")


@router.get("/me", response_model=AdminUserOut)
async def me(current_user: CurrentAdmin):
    return current_user
