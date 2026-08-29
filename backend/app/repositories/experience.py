from app.models.experience import Experience
from app.repositories.base import CRUDRepository


class ExperienceRepository(CRUDRepository[Experience]):
    model = Experience
    search_columns = ("organization", "position", "description_markdown")
    default_order = ("display_order",)
