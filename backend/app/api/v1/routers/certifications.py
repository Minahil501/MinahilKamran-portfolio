from functools import partial

from app.api.v1.factory import CrudRouterConfig, RelationField, build_crud_router
from app.models.certification import Certification
from app.models.skill import Skill
from app.rag.embedding_service import delete_embedding, sync_certification_embedding
from app.rag.models import SourceType
from app.repositories.certification import CertificationRepository
from app.schemas.certification import (
    CertificationAdminOut,
    CertificationCreate,
    CertificationPublicOut,
    CertificationUpdate,
)

router = build_crud_router(
    CrudRouterConfig(
        prefix="/certifications",
        tags=["certifications"],
        repository_cls=CertificationRepository,
        model=Certification,
        create_schema=CertificationCreate,
        update_schema=CertificationUpdate,
        public_out_schema=CertificationPublicOut,
        admin_out_schema=CertificationAdminOut,
        slug_source_field="name",
        filter_params=["category"],
        relation_fields=[RelationField("skill_ids", "skills", Skill)],
        on_change=sync_certification_embedding,
        on_delete=partial(delete_embedding, SourceType.CERTIFICATION),
    )
)
