from app.models.achievement import Achievement
from app.repositories.base import CRUDRepository


class AchievementRepository(CRUDRepository[Achievement]):
    model = Achievement
    search_columns = ("title", "organization", "description_markdown")
    default_order = ("display_order",)
