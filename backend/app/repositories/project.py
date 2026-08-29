from app.models.project import Project
from app.repositories.base import CRUDRepository


class ProjectRepository(CRUDRepository[Project]):
    model = Project
    search_columns = ("name", "tagline", "description_markdown")
    default_order = ("display_order",)
