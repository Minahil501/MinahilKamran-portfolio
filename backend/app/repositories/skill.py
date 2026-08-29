from app.models.skill import Skill
from app.repositories.base import CRUDRepository


class SkillRepository(CRUDRepository[Skill]):
    model = Skill
    search_columns = ("name",)
    default_order = ("display_order",)
