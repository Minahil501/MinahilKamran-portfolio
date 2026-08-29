"""Generic async CRUD repository shared by every resource.

Centralizing list/filter/paginate/create/update/delete here is what lets 15+
resources exist without duplicated query logic (see docs/API.md and
docs/ARCHITECTURE.md's "repositories" layer). Resource-specific repositories
subclass this and override `_apply_filters`/`_search_columns` as needed.
"""
import math
import uuid
from typing import Any, Generic, TypeVar

from sqlalchemy import Select, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppError

ModelType = TypeVar("ModelType")


class CRUDRepository(Generic[ModelType]):
    model: type[ModelType]
    #: columns eligible for the free-text `search` query param
    search_columns: tuple[str, ...] = ()
    #: default sort column when the caller doesn't pass ?sort=; only the
    #: first element is used (see `_apply_sort`) — subclasses set this to a
    #: single-element tuple, e.g. ("display_order",) or ("start_date",).
    default_order: tuple[str, ...] = ("display_order",)

    def __init__(self, db: AsyncSession):
        self.db = db

    # -- read ------------------------------------------------------------

    def _base_query(self, *, published_only: bool) -> Select:
        stmt = select(self.model)
        if published_only and hasattr(self.model, "is_published"):
            stmt = stmt.where(self.model.is_published.is_(True))
        return stmt

    def _apply_filters(self, stmt: Select, filters: dict[str, Any]) -> Select:
        for key, value in filters.items():
            if value is None:
                continue
            column = getattr(self.model, key, None)
            if column is None:
                continue
            stmt = stmt.where(column == value)
        return stmt

    def _apply_search(self, stmt: Select, search: str | None) -> Select:
        if not search or not self.search_columns:
            return stmt
        conditions = []
        for col_name in self.search_columns:
            column = getattr(self.model, col_name, None)
            if column is not None:
                conditions.append(column.ilike(f"%{search}%"))
        if conditions:
            stmt = stmt.where(or_(*conditions))
        return stmt

    def _apply_sort(self, stmt: Select, sort: str | None, order: str) -> Select:
        sort_field = sort or (self.default_order[0] if self.default_order else "created_at")
        column = getattr(self.model, sort_field, None)
        if column is None:
            return stmt
        return stmt.order_by(column.desc() if order == "desc" else column.asc())

    async def list(
        self,
        *,
        published_only: bool,
        filters: dict[str, Any] | None = None,
        search: str | None = None,
        sort: str | None = None,
        order: str = "asc",
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[ModelType], int]:
        stmt = self._base_query(published_only=published_only)
        stmt = self._apply_filters(stmt, filters or {})
        stmt = self._apply_search(stmt, search)

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = (await self.db.execute(count_stmt)).scalar_one()

        stmt = self._apply_sort(stmt, sort, order)
        stmt = stmt.offset((page - 1) * page_size).limit(page_size)
        result = await self.db.execute(stmt)
        items = list(result.scalars().unique().all())
        return items, total

    async def get(self, id: uuid.UUID, *, published_only: bool = False) -> ModelType | None:
        stmt = self._base_query(published_only=published_only).where(self.model.id == id)
        result = await self.db.execute(stmt)
        return result.scalars().unique().first()

    async def get_by_slug(self, slug: str, *, published_only: bool = False) -> ModelType | None:
        if not hasattr(self.model, "slug"):
            return None
        stmt = self._base_query(published_only=published_only).where(self.model.slug == slug)
        result = await self.db.execute(stmt)
        return result.scalars().unique().first()

    async def get_or_404(self, id: uuid.UUID, *, published_only: bool = False) -> ModelType:
        obj = await self.get(id, published_only=published_only)
        if obj is None:
            raise AppError("NOT_FOUND", f"{self.model.__name__} not found", status_code=404)
        return obj

    # -- write -------------------------------------------------------------

    async def create(self, obj: ModelType) -> ModelType:
        self.db.add(obj)
        await self.db.commit()
        await self.db.refresh(obj)
        return obj

    async def update(self, obj: ModelType, data: dict[str, Any]) -> ModelType:
        for key, value in data.items():
            if value is not None or key in getattr(obj, "__nullable_patchable__", set()):
                setattr(obj, key, value)
        await self.db.commit()
        await self.db.refresh(obj)
        return obj

    async def delete(self, obj: ModelType) -> None:
        await self.db.delete(obj)
        await self.db.commit()

    async def count(self, *, published_only: bool = False) -> int:
        stmt = select(func.count()).select_from(self._base_query(published_only=published_only).subquery())
        return (await self.db.execute(stmt)).scalar_one()

    @staticmethod
    def paginate_meta(total: int, page: int, page_size: int) -> dict[str, int]:
        pages = max(1, math.ceil(total / page_size)) if page_size else 1
        return {"total": total, "page": page, "page_size": page_size, "pages": pages}
