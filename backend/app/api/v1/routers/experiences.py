from functools import partial

from app.api.v1.factory import ChildListField, CrudRouterConfig, RelationField, build_crud_router
from app.models.experience import Experience, ExperienceAchievement, ExperienceResponsibility
from app.models.project import Project
from app.models.taxonomy import Technology
from app.rag.embedding_service import delete_embedding, sync_experience_embedding
from app.rag.models import SourceType
from app.repositories.experience import ExperienceRepository
from app.schemas.experience import (
    ExperienceAdminOut,
    ExperienceCreate,
    ExperiencePublicOut,
    ExperienceUpdate,
)

router = build_crud_router(
    CrudRouterConfig(
        prefix="/experiences",
        tags=["experience"],
        repository_cls=ExperienceRepository,
        model=Experience,
        create_schema=ExperienceCreate,
        update_schema=ExperienceUpdate,
        public_out_schema=ExperiencePublicOut,
        admin_out_schema=ExperienceAdminOut,
        slug_source_field="position",
        filter_params=["employment_type", "is_current"],
        relation_fields=[
            RelationField("technology_ids", "technologies", Technology),
            RelationField("project_ids", "projects", Project),
        ],
        child_list_fields=[
            ChildListField("responsibilities", "responsibilities", ExperienceResponsibility, "experience_id"),
            ChildListField("achievements", "achievements", ExperienceAchievement, "experience_id"),
        ],
        on_change=sync_experience_embedding,
        on_delete=partial(delete_embedding, SourceType.EXPERIENCE),
    )
)
