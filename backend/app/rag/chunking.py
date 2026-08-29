"""Builds the text that actually gets embedded for each source entity, and
the small metadata dict stored alongside it so Resume Tailor's search
results don't need a second query back to the source table.
"""
from app.models.certification import Certification
from app.models.experience import Experience
from app.models.project import Project
from app.models.skill import Skill

# Covers both the current skill-category taxonomy and the older one still on
# a handful of not-currently-featured skills (never migrated when the
# taxonomy changed — those rows are still embedded/searchable here even
# though they're hidden from the public Skills section). Shared with
# app/rag/router.py's response labels so both stay in sync.
CATEGORY_LABELS = {
    "languages": "Languages",
    "frontend": "Frontend",
    "backend_db": "Backend & DB",
    "data_ai_ml": "Data Science & AI/ML",
    "deployment_tools": "Deployment & Tools",
    "ai_ml": "AI/ML",
    "genai": "GenAI",
    "dev": "Dev",
    "data": "Data",
    "cloud": "Cloud",
    "programming": "Programming",
    "other": "Other",
}


def humanize_category(value: str) -> str:
    return CATEGORY_LABELS.get(value, value.replace("_", " ").replace("-", " ").title())


def build_project_text(project: Project) -> str:
    parts = [project.name, project.tagline]
    if project.problem_statement:
        parts.append(project.problem_statement)
    if project.solution:
        parts.append(project.solution)
    if project.description_markdown:
        parts.append(project.description_markdown)
    for feature in project.features:
        parts.append(feature.text)
    for result in project.results:
        parts.append(f"{result.label}: {result.value}")
    if project.technologies:
        parts.append("Tech stack: " + ", ".join(t.name for t in project.technologies))
    return "\n".join(p for p in parts if p)


def build_project_meta(project: Project) -> dict:
    return {
        "name": project.name,
        "slug": project.slug,
        "tagline": project.tagline,
        "technologies": [t.name for t in project.technologies],
        "image": project.cover_image.cloudinary_url if project.cover_image else None,
    }


def build_skill_text(skill: Skill) -> str:
    # A short label-value fragment ("Python\nCategory: languages") gives an
    # embedding model almost no semantic surface to match against a full
    # paragraph job description, systematically depressing similarity scores
    # for every skill regardless of true relevance. A real sentence with the
    # category spelled out in English fixes that.
    category_label = humanize_category(skill.category)
    proficiency = f", at a {skill.proficiency_level} level" if skill.proficiency_level else ""
    text = f"{skill.name} is one of the skills used, in the {category_label} category{proficiency}."
    if skill.projects:
        text += " Applied in: " + ", ".join(p.name for p in skill.projects) + "."
    return text


def build_skill_meta(skill: Skill) -> dict:
    return {"name": skill.name, "category": skill.category}


def build_experience_text(experience: Experience) -> str:
    parts = [f"{experience.position} at {experience.organization}"]
    if experience.description_markdown:
        parts.append(experience.description_markdown)
    for responsibility in experience.responsibilities:
        parts.append(responsibility.text)
    for achievement in experience.achievements:
        parts.append(achievement.text)
    if experience.technologies:
        parts.append("Tech stack: " + ", ".join(t.name for t in experience.technologies))
    return "\n".join(p for p in parts if p)


def build_experience_meta(experience: Experience) -> dict:
    return {"position": experience.position, "organization": experience.organization}


def build_certification_text(certification: Certification) -> str:
    category_label = humanize_category(certification.category)
    text = f"{certification.name}, issued by {certification.issuing_organization}, in the {category_label} category."
    if certification.skills:
        text += " Related skills: " + ", ".join(s.name for s in certification.skills) + "."
    return text


def build_certification_meta(certification: Certification) -> dict:
    return {"name": certification.name, "issuing_organization": certification.issuing_organization}
