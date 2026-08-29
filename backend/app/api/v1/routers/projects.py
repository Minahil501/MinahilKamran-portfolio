"""Projects — see docs/CONTENT_MODEL.md#projects-the-trickiest-case-resolved.

One table, filtered three ways on the frontend via query params:
  GET /projects?tier=featured                → homepage Featured/Domain work
  GET /projects?project_type=professional     → Complete CS Journey archive
  GET /projects?project_type=course           → Course/Academic projects
Plus ?category_id=, ?domain=, ?search=, ?sort=, ?order= per docs/API.md.
"""
from functools import partial

from app.api.v1.factory import ChildListField, CrudRouterConfig, RelationField, build_crud_router
from app.models.experience import Experience
from app.models.project import (
    Project,
    ProjectFeature,
    ProjectGalleryImage,
    ProjectResult,
    ProjectTeamMember,
)
from app.models.publication import Publication
from app.models.taxonomy import Tag, Technology
from app.rag.embedding_service import delete_embedding, sync_project_embedding
from app.rag.models import SourceType
from app.repositories.project import ProjectRepository
from app.schemas.project import (
    ProjectAdminOut,
    ProjectCreate,
    ProjectPublicOut,
    ProjectUpdate,
)

router = build_crud_router(
    CrudRouterConfig(
        prefix="/projects",
        tags=["projects"],
        repository_cls=ProjectRepository,
        model=Project,
        create_schema=ProjectCreate,
        update_schema=ProjectUpdate,
        public_out_schema=ProjectPublicOut,
        admin_out_schema=ProjectAdminOut,
        slug_source_field="name",
        filter_params=["category_id", "domain", "project_type", "tier", "is_domain_project"],
        relation_fields=[
            RelationField("technology_ids", "technologies", Technology),
            RelationField("tag_ids", "tags", Tag),
            RelationField("related_research_ids", "related_research", Publication),
            RelationField("related_experience_ids", "related_experience", Experience),
        ],
        child_list_fields=[
            ChildListField("features", "features", ProjectFeature, "project_id"),
            ChildListField("results", "results", ProjectResult, "project_id"),
            ChildListField("gallery", "gallery", ProjectGalleryImage, "project_id"),
            ChildListField("team_members", "team_members", ProjectTeamMember, "project_id"),
        ],
        on_change=sync_project_embedding,
        on_delete=partial(delete_embedding, SourceType.PROJECT),
    )
)
