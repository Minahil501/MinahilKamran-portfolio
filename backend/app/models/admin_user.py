import enum
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class AdminRole(str, enum.Enum):
    ADMIN = "admin"  # single role today; extensible later, see docs/ADMIN_CMS.md


class AdminUser(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "admin_users"

    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    # Stored as a plain string (not a native Postgres ENUM) for consistency
    # with every other enum-like column in this schema — avoids Alembic's
    # notoriously painful ALTER TYPE migrations when a new value is added
    # later. Validated at the Pydantic schema layer instead.
    role: Mapped[str] = mapped_column(String(20), default=AdminRole.ADMIN.value, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
