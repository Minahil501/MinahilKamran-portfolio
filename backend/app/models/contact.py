from sqlalchemy import Boolean, String, Text

from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import TimestampMixin, UUIDPrimaryKeyMixin, Base


class ContactMessage(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Contact form submissions. Never exposed via a public read endpoint —
    admin-only inbox. See docs/SECURITY.md#input-validation."""

    __tablename__ = "contact_messages"

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    subject: Mapped[str | None] = mapped_column(String(300), nullable=True)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    ip_address_hash: Mapped[str | None] = mapped_column(String(128), nullable=True)
