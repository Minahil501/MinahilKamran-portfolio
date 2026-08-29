from app.api.v1.factory import ChildListField, CrudRouterConfig, RelationField, build_crud_router
from app.models.publication import Publication, PublicationAuthor
from app.models.taxonomy import Technology
from app.repositories.publication import PublicationRepository
from app.schemas.publication import (
    PublicationAdminOut,
    PublicationCreate,
    PublicationPublicOut,
    PublicationUpdate,
)

router = build_crud_router(
    CrudRouterConfig(
        prefix="/publications",
        tags=["research"],
        repository_cls=PublicationRepository,
        model=Publication,
        create_schema=PublicationCreate,
        update_schema=PublicationUpdate,
        public_out_schema=PublicationPublicOut,
        admin_out_schema=PublicationAdminOut,
        slug_source_field="title",
        filter_params=["venue_type", "research_area"],
        relation_fields=[RelationField("technology_ids", "technologies", Technology)],
        child_list_fields=[ChildListField("authors", "authors", PublicationAuthor, "publication_id")],
    )
)
