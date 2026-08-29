"""The curated narrative layer — see docs/CONTENT_MODEL.md#the-timeline-vs-everything-else.
No slug/detail page; the timeline renders as one continuous interactive rail."""
from app.api.v1.factory import CrudRouterConfig, RelationField, build_crud_router
from app.models.taxonomy import Technology
from app.models.timeline import TimelineEvent
from app.repositories.timeline import TimelineEventRepository
from app.schemas.timeline import (
    TimelineEventAdminOut,
    TimelineEventCreate,
    TimelineEventPublicOut,
    TimelineEventUpdate,
)

router = build_crud_router(
    CrudRouterConfig(
        prefix="/timeline",
        tags=["timeline"],
        repository_cls=TimelineEventRepository,
        model=TimelineEvent,
        create_schema=TimelineEventCreate,
        update_schema=TimelineEventUpdate,
        public_out_schema=TimelineEventPublicOut,
        admin_out_schema=TimelineEventAdminOut,
        use_slug=False,
        filter_params=["category"],
        relation_fields=[RelationField("technology_ids", "technologies", Technology)],
    )
)
