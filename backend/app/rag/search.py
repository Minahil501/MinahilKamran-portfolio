"""pgvector similarity search over content_embeddings. Cosine distance, not
L2 — sentence-transformers/all-MiniLM-L6-v2 (the embedding model this app
uses) is trained for and documented to work with cosine similarity.
"""
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.rag.models import ContentEmbedding


class Match:
    """A search hit paired with its real cosine similarity, expressed as a
    0-100 score — not a fabricated match percentage."""

    __slots__ = ("row", "score")

    def __init__(self, row: ContentEmbedding, distance: float) -> None:
        self.row = row
        # cosine_distance is in [0, 2] for normalized vectors; similarity =
        # 1 - distance. Clamp since floating-point noise can push it a hair
        # outside [0, 1] at the extremes.
        self.score = round(max(0.0, min(1.0, 1 - distance)) * 100)


async def search(
    db: AsyncSession,
    query_embedding: list[float],
    source_type: str,
    limit: int,
    meta_category_in: list[str] | None = None,
) -> list[Match]:
    distance = ContentEmbedding.embedding.cosine_distance(query_embedding)
    stmt = select(ContentEmbedding, distance.label("distance")).where(ContentEmbedding.source_type == source_type)
    if meta_category_in is not None:
        stmt = stmt.where(ContentEmbedding.meta["category"].astext.in_(meta_category_in))
    stmt = stmt.order_by(distance).limit(limit)
    result = await db.execute(stmt)
    return [Match(row, dist) for row, dist in result.all()]
