"""Contact form submission — public POST, admin-only read. Rate-limited +
honeypot per docs/SECURITY.md#input-validation."""
import hashlib
import uuid

from fastapi import APIRouter, Query, Request, status
from sqlalchemy import select

from app.api.v1.deps import CurrentAdmin, DbSession
from app.core.exceptions import AppError
from app.core.rate_limit import limiter
from app.models.contact import ContactMessage
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.contact import ContactMessageCreate, ContactMessageOut

router = APIRouter(prefix="/contact", tags=["contact"])


def _hash_ip(ip: str) -> str:
    return hashlib.sha256(ip.encode()).hexdigest()


@router.post("", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("3/hour")
async def submit_contact_message(request: Request, payload: ContactMessageCreate, db: DbSession):
    if payload.website:
        # Honeypot tripped — pretend success so bots don't learn to adapt,
        # but don't actually store or notify anyone.
        return MessageResponse(message="Thanks for reaching out!")

    client_ip = request.client.host if request.client else "unknown"
    obj = ContactMessage(
        name=payload.name,
        email=payload.email,
        subject=payload.subject,
        message=payload.message,
        ip_address_hash=_hash_ip(client_ip),
    )
    db.add(obj)
    await db.commit()
    return MessageResponse(message="Thanks for reaching out! I'll get back to you soon.")


@router.get("/admin", response_model=PaginatedResponse[ContactMessageOut])
async def list_contact_messages(
    db: DbSession,
    current_user: CurrentAdmin,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    unread_only: bool = False,
):
    stmt = select(ContactMessage).order_by(ContactMessage.created_at.desc())
    if unread_only:
        stmt = stmt.where(ContactMessage.is_read.is_(False))
    rows = list((await db.execute(stmt)).scalars().all())
    total = len(rows)
    start = (page - 1) * page_size
    items = rows[start : start + page_size]
    pages = max(1, -(-total // page_size))
    return {
        "items": [
            ContactMessageOut(
                id=str(i.id), name=i.name, email=i.email, subject=i.subject, message=i.message, is_read=i.is_read
            )
            for i in items
        ],
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": pages,
    }


@router.patch("/admin/{message_id}/read", response_model=MessageResponse)
async def mark_message_read(message_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin):
    obj = await db.get(ContactMessage, message_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Message not found", status_code=404)
    obj.is_read = True
    await db.commit()
    return MessageResponse(message="Marked as read")
