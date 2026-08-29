from app.models.leadership import LeadershipRole
from app.repositories.base import CRUDRepository


class LeadershipRoleRepository(CRUDRepository[LeadershipRole]):
    model = LeadershipRole
    search_columns = ("organization", "role_title", "description_markdown")
    default_order = ("display_order",)
