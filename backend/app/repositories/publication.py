from app.models.publication import Publication
from app.repositories.base import CRUDRepository


class PublicationRepository(CRUDRepository[Publication]):
    model = Publication
    search_columns = ("title", "abstract", "research_area")
    default_order = ("display_order",)
