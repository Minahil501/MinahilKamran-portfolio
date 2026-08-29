"""Generic CRUD router factory.

With 15+ nearly-identical CRUD resources (see docs/API.md's route map), hand
writing each router would violate "no duplicated logic" (spec §39). Every
resource instead supplies a small config to `build_crud_router`, mirroring
the frontend's config-driven DataTable/CrudForm approach documented in
docs/ADMIN_CMS.md. Resource-specific quirks (computed stats, singleton
resources, auth) still get their own hand-written routers.
"""
import uuid
from dataclasses import dataclass, field
from typing import Any, Awaitable, Callable

from fastapi import APIRouter, BackgroundTasks, Request, status
from pydantic import BaseModel
from sqlalchemy import select

from app.api.v1.deps import CurrentAdmin, DbSession, Pagination
from app.core.exceptions import AppError
from app.core.slugs import generate_unique_slug
from app.repositories.base import CRUDRepository
from app.schemas.common import PaginatedResponse


@dataclass
class RelationField:
    """A many-to-many field expressed as `<name>_ids: list[UUID]` on the
    create/update schema, backed by a SQLAlchemy relationship attribute."""

    schema_field: str  # e.g. "technology_ids"
    relationship_attr: str  # e.g. "technologies"
    related_model: type


@dataclass
class ChildListField:
    """A one-to-many "dynamic list" field (e.g. project features, results,
    team members). On write, existing children are replaced wholesale with
    the provided list — matches the simple admin-form UX in docs/ADMIN_CMS.md."""

    schema_field: str  # e.g. "features"
    relationship_attr: str  # e.g. "features"
    child_model: type
    fk_field: str  # e.g. "project_id"


@dataclass
class CrudRouterConfig:
    prefix: str
    tags: list[str]
    repository_cls: type[CRUDRepository]
    model: type
    create_schema: type[BaseModel]
    update_schema: type[BaseModel]
    public_out_schema: type[BaseModel]
    admin_out_schema: type[BaseModel]
    use_slug: bool = True
    slug_source_field: str = "name"
    filter_params: list[str] = field(default_factory=list)
    relation_fields: list[RelationField] = field(default_factory=list)
    child_list_fields: list[ChildListField] = field(default_factory=list)
    allow_public_list: bool = True
    # Optional RAG hooks (see app/rag/embedding_service.py) — run via
    # BackgroundTasks so the admin save doesn't wait on the embedding
    # round-trip. Only resources that feed Resume Tailor (projects, skills,
    # experiences) set these; everything else is unaffected.
    on_change: Callable[[uuid.UUID], Awaitable[None]] | None = None
    on_delete: Callable[[uuid.UUID], Awaitable[None]] | None = None


def build_crud_router(cfg: CrudRouterConfig) -> APIRouter:
    router = APIRouter(prefix=cfg.prefix, tags=cfg.tags)
    relation_field_names = {rf.schema_field for rf in cfg.relation_fields}
    child_field_names = {cf.schema_field for cf in cfg.child_list_fields}

    def _scalar_kwargs(payload: BaseModel) -> dict[str, Any]:
        data = payload.model_dump(exclude_unset=True)
        for name in relation_field_names | child_field_names:
            data.pop(name, None)
        return data

    async def _apply_relations(db, obj, payload: BaseModel) -> None:
        data = payload.model_dump(exclude_unset=True)
        for rf in cfg.relation_fields:
            ids = data.get(rf.schema_field)
            if ids is None:
                continue
            if ids:
                result = await db.execute(select(rf.related_model).where(rf.related_model.id.in_(ids)))
                related_objs = list(result.scalars().all())
            else:
                related_objs = []
            # Force an async-safe load of the current collection before
            # overwriting it — a bare setattr on an unloaded collection
            # triggers a synchronous lazy-load that isn't valid under the
            # async engine (raises MissingGreenlet).
            await db.refresh(obj, attribute_names=[rf.relationship_attr])
            setattr(obj, rf.relationship_attr, related_objs)

    async def _apply_children(db, obj, payload: BaseModel) -> None:
        data = payload.model_dump(exclude_unset=True)
        for cf in cfg.child_list_fields:
            items = data.get(cf.schema_field)
            if items is None:
                continue
            await db.refresh(obj, attribute_names=[cf.relationship_attr])
            existing = getattr(obj, cf.relationship_attr)
            existing.clear()
            for idx, item in enumerate(items):
                kwargs = dict(item)
                kwargs.setdefault("display_order", idx)
                kwargs[cf.fk_field] = obj.id
                existing.append(cf.child_model(**kwargs))

    async def _get_filters(request: Request) -> dict[str, Any]:
        filters: dict[str, Any] = {}
        for name in cfg.filter_params:
            value = request.query_params.get(name)
            if value not in (None, ""):
                filters[name] = value
        return filters

    # -- LIST (public) --------------------------------------------------
    if cfg.allow_public_list:

        @router.get("", response_model=PaginatedResponse[cfg.public_out_schema])
        async def list_public(request: Request, db: DbSession, pagination: Pagination):
            repo = cfg.repository_cls(db)
            filters = await _get_filters(request)
            items, total = await repo.list(
                published_only=True,
                filters=filters,
                search=pagination.search,
                sort=pagination.sort,
                order=pagination.order,
                page=pagination.page,
                page_size=pagination.page_size,
            )
            meta = repo.paginate_meta(total, pagination.page, pagination.page_size)
            return {"items": items, **meta}

    # -- LIST (admin, includes drafts) -----------------------------------
    @router.get("/admin", response_model=PaginatedResponse[cfg.admin_out_schema])
    async def list_admin(request: Request, db: DbSession, pagination: Pagination, current_user: CurrentAdmin):
        repo = cfg.repository_cls(db)
        filters = await _get_filters(request)
        items, total = await repo.list(
            published_only=False,
            filters=filters,
            search=pagination.search,
            sort=pagination.sort,
            order=pagination.order,
            page=pagination.page,
            page_size=pagination.page_size,
        )
        meta = repo.paginate_meta(total, pagination.page, pagination.page_size)
        return {"items": items, **meta}

    # -- DETAIL -----------------------------------------------------------
    if cfg.use_slug:

        @router.get("/{slug}", response_model=cfg.public_out_schema)
        async def get_by_slug(slug: str, db: DbSession):
            repo = cfg.repository_cls(db)
            obj = await repo.get_by_slug(slug, published_only=True)
            if obj is None:
                raise AppError("NOT_FOUND", f"{cfg.model.__name__} not found", status_code=404)
            return obj

    @router.get("/id/{item_id}", response_model=cfg.admin_out_schema)
    async def get_by_id(item_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin):
        repo = cfg.repository_cls(db)
        return await repo.get_or_404(item_id)

    # -- CREATE -------------------------------------------------------------
    @router.post("", response_model=cfg.admin_out_schema, status_code=status.HTTP_201_CREATED)
    async def create(payload: cfg.create_schema, db: DbSession, current_user: CurrentAdmin, background_tasks: BackgroundTasks):
        kwargs = _scalar_kwargs(payload)
        if cfg.use_slug and not kwargs.get("slug"):
            source = kwargs.get(cfg.slug_source_field) or getattr(payload, cfg.slug_source_field, "item")
            kwargs["slug"] = await generate_unique_slug(db, cfg.model, source)
        obj = cfg.model(**kwargs)
        db.add(obj)
        await db.flush()  # assign obj.id before attaching relations/children
        await _apply_relations(db, obj, payload)
        await _apply_children(db, obj, payload)
        await db.commit()
        await db.refresh(obj)
        if cfg.on_change:
            background_tasks.add_task(cfg.on_change, obj.id)
        return obj

    # -- UPDATE (full) -------------------------------------------------------
    @router.put("/{item_id}", response_model=cfg.admin_out_schema)
    async def update(
        item_id: uuid.UUID, payload: cfg.update_schema, db: DbSession, current_user: CurrentAdmin, background_tasks: BackgroundTasks
    ):
        repo = cfg.repository_cls(db)
        obj = await repo.get_or_404(item_id)
        kwargs = _scalar_kwargs(payload)
        if cfg.use_slug and kwargs.get("slug"):
            kwargs["slug"] = await generate_unique_slug(db, cfg.model, kwargs["slug"], exclude_id=item_id)
        for key, value in kwargs.items():
            setattr(obj, key, value)
        await _apply_relations(db, obj, payload)
        await _apply_children(db, obj, payload)
        await db.commit()
        await db.refresh(obj)
        if cfg.on_change:
            background_tasks.add_task(cfg.on_change, obj.id)
        return obj

    # -- UPDATE (partial, e.g. toggle featured/published) ----------------
    @router.patch("/{item_id}", response_model=cfg.admin_out_schema)
    async def partial_update(
        item_id: uuid.UUID, payload: cfg.update_schema, db: DbSession, current_user: CurrentAdmin, background_tasks: BackgroundTasks
    ):
        return await update(item_id, payload, db, current_user, background_tasks)

    # -- DELETE ----------------------------------------------------------
    @router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
    async def delete(item_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin, background_tasks: BackgroundTasks):
        repo = cfg.repository_cls(db)
        obj = await repo.get_or_404(item_id)
        await repo.delete(obj)
        if cfg.on_delete:
            background_tasks.add_task(cfg.on_delete, item_id)

    return router
