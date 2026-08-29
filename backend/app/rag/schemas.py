from pydantic import BaseModel, Field


class ResumeTailorRequest(BaseModel):
    job_description: str = Field(min_length=30, max_length=8000)


class MatchedProject(BaseModel):
    name: str
    slug: str
    tagline: str
    technologies: list[str]
    why_matched: str
    score: int
    image: str | None = None


class MatchedEntry(BaseModel):
    """A matched skill or experience entry — real cosine-similarity score,
    no fabricated percentage."""

    name: str
    note: str
    score: int


class ResumeTailorResponse(BaseModel):
    summary: str
    matched_projects: list[MatchedProject]
    matched_skills: list[MatchedEntry]
    matched_experience: list[MatchedEntry]
    matched_certifications: list[MatchedEntry]
    cover_letter: str
