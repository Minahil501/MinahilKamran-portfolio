from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import MediaOut, ORMModel
from app.schemas.taxonomy import TagOut, TechnologyOut


# -- child sub-schemas ----------------------------------------------------

class ProjectFeatureIn(BaseModel):
    text: str


class ProjectFeatureOut(ORMModel):
    id: UUID
    text: str


class ProjectResultIn(BaseModel):
    label: str
    value: str


class ProjectResultOut(ORMModel):
    id: UUID
    label: str
    value: str


class ProjectGalleryImageIn(BaseModel):
    media_id: UUID
    caption: str | None = None


class ProjectGalleryImageOut(ORMModel):
    id: UUID
    media_id: UUID
    media: MediaOut | None = None
    caption: str | None = None


class ProjectTeamMemberIn(BaseModel):
    name: str
    role: str | None = None
    profile_url: str | None = None


class ProjectTeamMemberOut(ORMModel):
    id: UUID
    name: str
    role: str | None = None
    profile_url: str | None = None


# -- main schemas -----------------------------------------------------------

class ProjectCreate(BaseModel):
    slug: str | None = None
    name: str
    tagline: str = ""
    description_markdown: str = ""
    problem_statement: str | None = None
    solution: str | None = None
    category_id: UUID | None = None
    domain: str = "other"
    project_type: str = "professional"
    course_name: str | None = None
    semester_year: str | None = None
    year_start: int | None = None
    year_end: int | None = None
    github_url: str | None = None
    live_demo_url: str | None = None
    documentation_url: str | None = None
    video_url: str | None = None
    cover_image_media_id: UUID | None = None
    is_domain_project: bool = False
    is_featured: bool = False
    tier: str = "supporting"
    is_published: bool = False
    display_order: int = 0

    technology_ids: list[UUID] = []
    tag_ids: list[UUID] = []
    related_research_ids: list[UUID] = []
    related_experience_ids: list[UUID] = []
    features: list[ProjectFeatureIn] = []
    results: list[ProjectResultIn] = []
    gallery: list[ProjectGalleryImageIn] = []
    team_members: list[ProjectTeamMemberIn] = []


class ProjectUpdate(BaseModel):
    slug: str | None = None
    name: str | None = None
    tagline: str | None = None
    description_markdown: str | None = None
    problem_statement: str | None = None
    solution: str | None = None
    category_id: UUID | None = None
    domain: str | None = None
    project_type: str | None = None
    course_name: str | None = None
    semester_year: str | None = None
    year_start: int | None = None
    year_end: int | None = None
    github_url: str | None = None
    live_demo_url: str | None = None
    documentation_url: str | None = None
    video_url: str | None = None
    cover_image_media_id: UUID | None = None
    is_domain_project: bool | None = None
    is_featured: bool | None = None
    tier: str | None = None
    is_published: bool | None = None
    display_order: int | None = None

    technology_ids: list[UUID] | None = None
    tag_ids: list[UUID] | None = None
    related_research_ids: list[UUID] | None = None
    related_experience_ids: list[UUID] | None = None
    features: list[ProjectFeatureIn] | None = None
    results: list[ProjectResultIn] | None = None
    gallery: list[ProjectGalleryImageIn] | None = None
    team_members: list[ProjectTeamMemberIn] | None = None


class ProjectPublicOut(ORMModel):
    id: UUID
    slug: str
    name: str
    tagline: str
    description_markdown: str
    problem_statement: str | None = None
    solution: str | None = None
    domain: str
    project_type: str
    course_name: str | None = None
    semester_year: str | None = None
    year_start: int | None = None
    year_end: int | None = None
    github_url: str | None = None
    live_demo_url: str | None = None
    documentation_url: str | None = None
    video_url: str | None = None
    is_domain_project: bool
    is_featured: bool
    tier: str
    cover_image: MediaOut | None = None
    technologies: list[TechnologyOut] = []
    tags: list[TagOut] = []
    features: list[ProjectFeatureOut] = []
    results: list[ProjectResultOut] = []
    gallery: list[ProjectGalleryImageOut] = []
    team_members: list[ProjectTeamMemberOut] = []


class ProjectAdminOut(ProjectPublicOut):
    is_published: bool
    display_order: int
