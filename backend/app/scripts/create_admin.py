"""One-time admin account bootstrap. Run via:  python -m app.scripts.create_admin

Reads ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_FULL_NAME from the environment
(see .env.example). There is intentionally no public sign-up endpoint — this
script is the only way an admin account is ever created. See docs/SECURITY.md.
"""
import asyncio

from sqlalchemy import select

from app.core.config import settings
from app.core.security import hash_password
from app.db.session import AsyncSessionLocal
from app.models.admin_user import AdminUser


async def main() -> None:
    if not settings.admin_email or not settings.admin_password:
        raise SystemExit("Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env before running this script.")

    async with AsyncSessionLocal() as db:
        existing = await db.execute(select(AdminUser).where(AdminUser.email == settings.admin_email.lower()))
        if existing.scalar_one_or_none() is not None:
            print(f"Admin user {settings.admin_email} already exists — nothing to do.")
            return

        user = AdminUser(
            email=settings.admin_email.lower(),
            password_hash=hash_password(settings.admin_password),
            full_name=settings.admin_full_name or "Admin",
        )
        db.add(user)
        await db.commit()
        print(f"Created admin user: {user.email}")
        print("IMPORTANT: log in and change this password if it was a placeholder.")


if __name__ == "__main__":
    asyncio.run(main())
