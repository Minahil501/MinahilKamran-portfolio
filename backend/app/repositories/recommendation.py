from app.models.recommendation import Recommendation
from app.repositories.base import CRUDRepository


class RecommendationRepository(CRUDRepository[Recommendation]):
    model = Recommendation
    search_columns = ("person_name", "person_organization", "recommendation_text")
    default_order = ("display_order",)
