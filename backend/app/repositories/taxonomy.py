from app.models.taxonomy import ProjectCategory, Tag, Technology
from app.repositories.base import CRUDRepository


class TechnologyRepository(CRUDRepository[Technology]):
    model = Technology
    search_columns = ("name",)
    default_order = ("name",)


class TagRepository(CRUDRepository[Tag]):
    model = Tag
    search_columns = ("name",)
    default_order = ("name",)


class ProjectCategoryRepository(CRUDRepository[ProjectCategory]):
    model = ProjectCategory
    search_columns = ("name",)
    default_order = ("name",)
