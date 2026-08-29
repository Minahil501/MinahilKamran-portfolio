"""Aggregates every v1 resource router. See docs/API.md#route-map."""
from fastapi import APIRouter

from app.api.v1.routers import (
    about,
    achievements,
    auth,
    certifications,
    contact,
    education,
    experiences,
    leadership,
    media,
    projects,
    publications,
    recommendations,
    resume,
    settings,
    skills,
    social_links,
    stats,
    taxonomy,
    timeline,
)
from app.rag.router import router as resume_tailor

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(about.router)
api_router.include_router(social_links.router)
api_router.include_router(settings.router)
api_router.include_router(resume.router)
api_router.include_router(projects.router)
api_router.include_router(taxonomy.router)
api_router.include_router(experiences.router)
api_router.include_router(publications.router)
api_router.include_router(certifications.router)
api_router.include_router(achievements.router)
api_router.include_router(education.router)
api_router.include_router(skills.router)
api_router.include_router(timeline.router)
api_router.include_router(leadership.router)
api_router.include_router(recommendations.router)
api_router.include_router(media.router)
api_router.include_router(stats.router)
api_router.include_router(contact.router)
api_router.include_router(resume_tailor)
