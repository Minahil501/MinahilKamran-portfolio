from app.api.v1.factory import ChildListField, CrudRouterConfig, build_crud_router
from app.models.achievement import Achievement, AchievementMetric
from app.repositories.achievement import AchievementRepository
from app.schemas.achievement import (
    AchievementAdminOut,
    AchievementCreate,
    AchievementPublicOut,
    AchievementUpdate,
)

router = build_crud_router(
    CrudRouterConfig(
        prefix="/achievements",
        tags=["achievements"],
        repository_cls=AchievementRepository,
        model=Achievement,
        create_schema=AchievementCreate,
        update_schema=AchievementUpdate,
        public_out_schema=AchievementPublicOut,
        admin_out_schema=AchievementAdminOut,
        slug_source_field="title",
        filter_params=["category"],
        child_list_fields=[ChildListField("metrics", "metrics", AchievementMetric, "achievement_id")],
    )
)
