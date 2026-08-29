"""POST /resume-tailor — paste a job description, get back the most
relevant real projects/skills/experience (via pgvector cosine search over
content_embeddings) with real similarity scores, and a Groq-generated
tailored summary grounded in them. See app/rag/.
"""
import json

from fastapi import APIRouter, Request
from sqlalchemy import select

from app.api.v1.deps import DbSession
from app.core.rate_limit import limiter
from app.models.singleton import AboutProfile, SocialLink, SocialPlatform
from app.rag.chunking import humanize_category
from app.rag.clients import embed_text, generate_summary
from app.rag.models import SourceType
from app.rag.schemas import MatchedEntry, MatchedProject, ResumeTailorRequest, ResumeTailorResponse
from app.rag.search import Match, search

router = APIRouter(prefix="/resume-tailor", tags=["resume-tailor"])


async def _get_contact_info(db) -> dict:
    about = (await db.execute(select(AboutProfile).order_by(AboutProfile.id).limit(1))).scalar_one_or_none()
    links = (await db.execute(select(SocialLink))).scalars().all()
    by_platform = {link.platform: link.url for link in links}
    return {
        "full_name": about.full_name if about else "",
        "career_direction": (about.career_direction or about.headline) if about else "",
        "email": by_platform.get(SocialPlatform.EMAIL, "").removeprefix("mailto:"),
        "linkedin": by_platform.get(SocialPlatform.LINKEDIN, ""),
        "github": by_platform.get(SocialPlatform.GITHUB, ""),
    }


def _build_prompt(
    job_description: str,
    projects: list[Match],
    skills: list[Match],
    experiences: list[Match],
    certifications: list[Match],
    candidate_name: str,
    candidate_role: str,
) -> str:
    # Groq's free tier has an 8000 tokens-per-minute hard cap covering
    # prompt + max_tokens combined. Full project content (some run 2000+
    # chars) times 3 projects plus the certifications/cover-letter additions
    # pushed real requests over that limit — a 500 in production, not a
    # theoretical concern. Truncating to a representative snippet is enough
    # for Groq to write an accurate reason without needing the full text.
    project_lines = []
    for i, m in enumerate(projects, start=1):
        tech = ", ".join(m.row.meta.get("technologies", []))
        content = m.row.content if len(m.row.content) <= 400 else m.row.content[:400].rsplit(" ", 1)[0] + "…"
        project_lines.append(f"{i}. {m.row.meta.get('name')} (slug: {m.row.meta.get('slug')})\n   {content}\n   Tech: {tech}")

    skill_names = ", ".join(m.row.meta.get("name", "") for m in skills)
    experience_lines = [f"- {m.row.meta.get('position')} at {m.row.meta.get('organization')}" for m in experiences]
    certification_lines = [
        f"- {m.row.meta.get('name')} (issued by {m.row.meta.get('issuing_organization')})" for m in certifications
    ]

    return f"""You are helping tailor a candidate's portfolio pitch to a specific job description.

CANDIDATE NAME: {candidate_name or "The candidate"}
CANDIDATE'S STATED ROLE/FIELD: {candidate_role or "not specified"}

JOB DESCRIPTION:
{job_description}

CANDIDATE'S MOST RELEVANT PROJECTS:
{chr(10).join(project_lines)}

CANDIDATE'S OTHER RELEVANT SKILLS: {skill_names or "none listed"}

CANDIDATE'S RELEVANT EXPERIENCE:
{chr(10).join(experience_lines) or "none listed"}

CANDIDATE'S RELEVANT CERTIFICATIONS:
{chr(10).join(certification_lines) or "none listed"}

Respond with ONLY valid JSON, no markdown fences, no commentary, in exactly this shape:
{{
  "summary": "a 2-3 sentence tailored summary of why this candidate fits the role, written in third person, grounded only in the information above — no invented claims",
  "project_reasons": {{"<project-slug>": "one sentence on why this specific project is relevant to the job description", ...one entry per project listed above...}},
  "cover_letter_body": "2-4 short paragraphs (plain text, no markdown, no salutation like 'Dear...', no sign-off like 'Sincerely...' — just the body) written in first person AS the candidate, in a genuinely humble and modest tone throughout. Open with a brief, plain self-introduction — one or two sentences giving their name and stated role/field (from above) — before moving into why they're a good fit. Grounded ONLY in the real projects/skills/experience listed above, no invented claims, no exaggerated self-praise. Explain concretely why they're a good fit for this specific role, referencing the actual matched projects/skills/experience by name, and close with genuine enthusiasm about the opportunity to contribute and to keep learning."
}}"""


def _parse_llm_response(raw: str) -> dict:
    text = raw.strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.startswith("json"):
            text = text[4:]
    try:
        return json.loads(text)
    except (json.JSONDecodeError, ValueError):
        return {"summary": raw.strip(), "project_reasons": {}}


def _assemble_cover_letter(body: str, contact: dict) -> str:
    from datetime import date

    lines = [date.today().strftime("%B %d, %Y"), "", "Dear Hiring Manager,", "", body.strip(), ""]
    if contact["email"]:
        lines.append(f"Please feel free to reach out to me at {contact['email']} — I'd welcome the chance to discuss further.")
        lines.append("")
    lines.append("Sincerely,")
    lines.append(contact["full_name"] or "")
    if contact["linkedin"] or contact["github"]:
        lines.append("")
        if contact["linkedin"]:
            lines.append(f"LinkedIn: {contact['linkedin']}")
        if contact["github"]:
            lines.append(f"GitHub: {contact['github']}")
    return "\n".join(lines)


@router.post("", response_model=ResumeTailorResponse)
@limiter.limit("10/hour")
async def tailor_resume(request: Request, payload: ResumeTailorRequest, db: DbSession):
    query_embedding = await embed_text(payload.job_description, is_query=True)

    matched_projects = await search(db, query_embedding, SourceType.PROJECT, limit=3)
    # Split so a strongly-matching soft skill can't crowd every hard tool/tech
    # slot out of the top-K, or vice versa — each pool gets its own
    # guaranteed share, then both get merged back into one Skills group for
    # display (category='other' is exactly the soft-skill set — see
    # app/rag/router.py callers and the Skill seed data).
    tool_skills = await search(
        db, query_embedding, SourceType.SKILL, limit=8,
        meta_category_in=["languages", "frontend", "backend_db", "data_ai_ml", "deployment_tools"],
    )
    soft_skills = await search(db, query_embedding, SourceType.SKILL, limit=2, meta_category_in=["other"])
    matched_skills = sorted(tool_skills + soft_skills, key=lambda m: -m.score)
    matched_experience = await search(db, query_embedding, SourceType.EXPERIENCE, limit=3)
    matched_certifications = await search(db, query_embedding, SourceType.CERTIFICATION, limit=2)

    contact = await _get_contact_info(db)

    if not matched_projects:
        return ResumeTailorResponse(
            summary="No projects have been indexed yet — run the embedding backfill first.",
            matched_projects=[],
            matched_skills=[],
            matched_experience=[],
            matched_certifications=[],
            cover_letter="",
        )

    prompt = _build_prompt(
        payload.job_description,
        matched_projects,
        matched_skills,
        matched_experience,
        matched_certifications,
        contact["full_name"],
        contact["career_direction"],
    )
    raw_response = await generate_summary(prompt)
    parsed = _parse_llm_response(raw_response)
    reasons: dict = parsed.get("project_reasons", {}) if isinstance(parsed, dict) else {}
    cover_letter_body = (parsed.get("cover_letter_body") if isinstance(parsed, dict) else None) or ""

    return ResumeTailorResponse(
        summary=(parsed.get("summary") if isinstance(parsed, dict) else None) or raw_response,
        cover_letter=_assemble_cover_letter(cover_letter_body, contact),
        matched_projects=[
            MatchedProject(
                name=m.row.meta.get("name", ""),
                slug=m.row.meta.get("slug", ""),
                tagline=m.row.meta.get("tagline", ""),
                technologies=m.row.meta.get("technologies", []),
                why_matched=reasons.get(m.row.meta.get("slug", ""), "Strong overlap with the job description's requirements."),
                score=m.score,
                image=m.row.meta.get("image"),
            )
            for m in matched_projects
        ],
        matched_skills=[
            MatchedEntry(name=m.row.meta.get("name", ""), note=humanize_category(m.row.meta.get("category", "")), score=m.score)
            for m in matched_skills
        ],
        matched_experience=[
            MatchedEntry(name=m.row.meta.get("position", ""), note=m.row.meta.get("organization", ""), score=m.score)
            for m in matched_experience
        ],
        matched_certifications=[
            MatchedEntry(name=m.row.meta.get("name", ""), note=m.row.meta.get("issuing_organization", ""), score=m.score)
            for m in matched_certifications
        ],
    )
