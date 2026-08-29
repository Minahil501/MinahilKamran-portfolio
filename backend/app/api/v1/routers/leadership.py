"""Unified Leadership / Ambassadorship / Volunteering — filter via ?role_kind=.
See docs/CONTENT_MODEL.md#leadership-ambassadorship-volunteering-unified-table-filterable-ui."""
from app.api.v1.factory import ChildListField, CrudRouterConfig, build_crud_router
from app.models.leadership import LeadershipAchievement, LeadershipResponsibility, LeadershipRole
from app.repositories.leadership import LeadershipRoleRepository
from app.schemas.leadership import (
    LeadershipRoleAdminOut,
    LeadershipRoleCreate,
    LeadershipRolePublicOut,
    LeadershipRoleUpdate,
)

router = build_crud_router(
    CrudRouterConfig(
        prefix="/leadership",
        tags=["leadership"],
        repository_cls=LeadershipRoleRepository,
        model=LeadershipRole,
        create_schema=LeadershipRoleCreate,
        update_schema=LeadershipRoleUpdate,
        public_out_schema=LeadershipRolePublicOut,
        admin_out_schema=LeadershipRoleAdminOut,
        slug_source_field="role_title",
        filter_params=["role_kind"],
        child_list_fields=[
            ChildListField("responsibilities", "responsibilities", LeadershipResponsibility, "role_id"),
            ChildListField("achievements", "achievements", LeadershipAchievement, "role_id"),
        ],
    )
)
