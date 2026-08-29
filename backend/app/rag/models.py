"""The pgvector-backed table Resume Tailor searches. One row per embedded
chunk of real portfolio content (a project, a skill, an experience). Kept
in sync with the source tables by app/rag/embedding_service.py, called from
the relevant admin routers on create/update/delete — see docs/API.md.
"""
import uuid

from pgvector.sqlalchemy import Vector
from sqlalchemy import String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

# BAAI/bge-small-en-v1.5 (the Hugging Face embedding model this project
# uses) produces 384-dim vectors — not 1536 like OpenAI's models.
EMBEDDING_DIM = 384


class SourceType:
    """Not a DB enum (see docs/DATABASE.md's plain-string-enum convention) —
    just the valid values app/rag code writes/filters on."""

    PROJECT = "project"
    SKILL = "skill"
    EXPERIENCE = "experience"
    CERTIFICATION = "certification"


class ContentEmbedding(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "content_embeddings"
    # No ivfflat index yet — its clustering (the `lists` param) needs tuning
    # against real data volume, and this table starts empty/small (dozens of
    # rows). A sequential scan is plenty fast at that scale; add the index
    # via a follow-up migration once there's enough content for it to matter.
    __table_args__ = (UniqueConstraint("source_type", "source_id", name="uq_content_embeddings_source"),)

    source_type: Mapped[str] = mapped_column(String(20), nullable=False)
    source_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    embedding: Mapped[list[float]] = mapped_column(Vector(EMBEDDING_DIM), nullable=False)
    # Denormalized display fields (name, slug, url, ...) so Resume Tailor's
    # search results don't need a second query back to the source table.
    meta: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
