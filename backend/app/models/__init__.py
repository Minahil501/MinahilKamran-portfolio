"""Import every model module so SQLAlemy's mapper registry is fully populated
before Alembic autogenerate or `Base.metadata.create_all` runs. Order matters
only in that everything must be imported before any relationship() string
reference is resolved — Python's import system + SQLAlchemy's lazy mapper
configuration handles the rest regardless of the order below.
"""
from app.db.base import Base  # noqa: F401

from app.models.admin_user import AdminUser  # noqa: F401
from app.models.media import Media  # noqa: F401
from app.models.taxonomy import Technology, Tag, ProjectCategory  # noqa: F401
from app.models.singleton import AboutProfile, SocialLink, SiteSettings  # noqa: F401
from app.models.project import (  # noqa: F401
    Project,
    ProjectGalleryImage,
    ProjectFeature,
    ProjectResult,
    ProjectTeamMember,
)
from app.models.experience import (  # noqa: F401
    Experience,
    ExperienceResponsibility,
    ExperienceAchievement,
)
from app.models.publication import Publication, PublicationAuthor  # noqa: F401
from app.models.certification import Certification  # noqa: F401
from app.models.achievement import Achievement, AchievementMetric  # noqa: F401
from app.models.education import Education  # noqa: F401
from app.models.skill import Skill  # noqa: F401
from app.models.timeline import TimelineEvent  # noqa: F401
from app.models.leadership import (  # noqa: F401
    LeadershipRole,
    LeadershipResponsibility,
    LeadershipAchievement,
)
from app.models.recommendation import Recommendation  # noqa: F401
from app.models.contact import ContactMessage  # noqa: F401
from app.rag.models import ContentEmbedding  # noqa: F401

__all__ = [
    "Base",
    "AdminUser",
    "Media",
    "Technology",
    "Tag",
    "ProjectCategory",
    "AboutProfile",
    "SocialLink",
    "SiteSettings",
    "Project",
    "ProjectGalleryImage",
    "ProjectFeature",
    "ProjectResult",
    "ProjectTeamMember",
    "Experience",
    "ExperienceResponsibility",
    "ExperienceAchievement",
    "Publication",
    "PublicationAuthor",
    "Certification",
    "Achievement",
    "AchievementMetric",
    "Education",
    "Skill",
    "TimelineEvent",
    "LeadershipRole",
    "LeadershipResponsibility",
    "LeadershipAchievement",
    "Recommendation",
    "ContactMessage",
    "ContentEmbedding",
]
