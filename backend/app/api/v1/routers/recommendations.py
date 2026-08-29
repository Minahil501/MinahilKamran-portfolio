"""Recommendations/testimonials — public GET only returns is_published=true
rows, i.e. ones the owner has explicitly approved. See docs/DATABASE.md."""
from app.api.v1.factory import CrudRouterConfig, build_crud_router
from app.models.recommendation import Recommendation
from app.repositories.recommendation import RecommendationRepository
from app.schemas.recommendation import (
    RecommendationAdminOut,
    RecommendationCreate,
    RecommendationPublicOut,
    RecommendationUpdate,
)

router = build_crud_router(
    CrudRouterConfig(
        prefix="/recommendations",
        tags=["recommendations"],
        repository_cls=RecommendationRepository,
        model=Recommendation,
        create_schema=RecommendationCreate,
        update_schema=RecommendationUpdate,
        public_out_schema=RecommendationPublicOut,
        admin_out_schema=RecommendationAdminOut,
        use_slug=False,
    )
)
