// Mirrors the backend Pydantic response schemas — see docs/API.md.
// Kept as a single flat file for now; if this grows, split per-resource
// alongside the backend's app/schemas/ layout.

export interface Media {
  id: string;
  cloudinary_url: string;
  resource_type: string;
  width?: number | null;
  height?: number | null;
  alt_text?: string | null;
}

export interface Technology {
  id: string;
  name: string;
  slug: string;
  category: string;
  website_url?: string | null;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface ProjectFeature {
  id: string;
  text: string;
}

export interface ProjectResult {
  id: string;
  label: string;
  value: string;
}

export interface ProjectGalleryImage {
  id: string;
  media_id: string;
  media?: Media | null;
  caption?: string | null;
}

export interface ProjectTeamMember {
  id: string;
  name: string;
  role?: string | null;
  profile_url?: string | null;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description_markdown: string;
  problem_statement?: string | null;
  solution?: string | null;
  domain: string;
  project_type: "professional" | "course" | "experiment";
  course_name?: string | null;
  semester_year?: string | null;
  year_start?: number | null;
  year_end?: number | null;
  github_url?: string | null;
  live_demo_url?: string | null;
  documentation_url?: string | null;
  video_url?: string | null;
  is_domain_project: boolean;
  is_featured: boolean;
  tier: "featured" | "supporting" | "archive";
  cover_image?: Media | null;
  technologies: Technology[];
  tags: Tag[];
  features: ProjectFeature[];
  results: ProjectResult[];
  gallery: ProjectGalleryImage[];
  team_members: ProjectTeamMember[];
  is_published?: boolean;
  display_order?: number;
}

export interface Experience {
  id: string;
  slug: string;
  organization: string;
  position: string;
  employment_type: string;
  location?: string | null;
  is_remote: boolean;
  start_date: string;
  end_date?: string | null;
  is_current: boolean;
  description_markdown: string;
  external_url?: string | null;
  is_featured: boolean;
  technologies: Technology[];
  responsibilities: { id: string; text: string }[];
  achievements: { id: string; text: string }[];
}

export interface Publication {
  id: string;
  slug: string;
  title: string;
  venue?: string | null;
  venue_type: string;
  publication_date?: string | null;
  abstract?: string | null;
  keywords?: string[] | null;
  my_contribution?: string | null;
  research_area?: string | null;
  doi?: string | null;
  paper_url?: string | null;
  repository_url?: string | null;
  related_project_id?: string | null;
  is_featured: boolean;
  cover_image?: Media | null;
  technologies: Technology[];
  authors: { id: string; name: string; is_owner: boolean }[];
}

export interface Certification {
  id: string;
  slug: string;
  name: string;
  issuing_organization: string;
  issue_date?: string | null;
  expiry_date?: string | null;
  credential_id?: string | null;
  credential_url?: string | null;
  issuing_organization_logo_url?: string | null;
  category: string;
  is_featured: boolean;
}

export interface Achievement {
  id: string;
  slug: string;
  title: string;
  date?: string | null;
  organization?: string | null;
  description_markdown?: string | null;
  proof_url?: string | null;
  category: string;
  is_featured: boolean;
  metrics: { id: string; label: string; value: string }[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field_of_study?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  grade_display?: string | null;
  show_grade: boolean;
  description_markdown?: string | null;
  relevant_coursework?: string[] | null;
  external_url?: string | null;
}

export interface Skill {
  id: string;
  name: string;
  slug: string;
  category: string;
  proficiency_level?: string | null;
  years_experience?: number | null;
  is_featured: boolean;
  display_order: number;
  projects: { id: string; name: string; slug: string }[];
}

export interface TimelineEvent {
  id: string;
  title: string;
  organization?: string | null;
  category: string;
  start_date: string;
  end_date?: string | null;
  description_markdown?: string | null;
  external_url?: string | null;
  is_featured: boolean;
  technologies: Technology[];
}

export interface LeadershipRole {
  id: string;
  slug: string;
  role_kind: "leadership" | "ambassadorship" | "volunteering";
  organization: string;
  role_title: string;
  start_date: string;
  end_date?: string | null;
  is_current: boolean;
  description_markdown?: string | null;
  external_url?: string | null;
  is_featured: boolean;
  responsibilities: { id: string; text: string }[];
  achievements: { id: string; text: string }[];
}

export interface Recommendation {
  id: string;
  person_name: string;
  person_position?: string | null;
  person_organization?: string | null;
  recommendation_text: string;
  linkedin_url?: string | null;
  date_received?: string | null;
  relationship_context?: string | null;
  is_featured: boolean;
}

export interface AboutProfile {
  full_name: string;
  headline: string;
  short_intro: string;
  bio_markdown: string;
  profile_image?: Media | null;
  location?: string | null;
  years_experience_override?: number | null;
  career_direction?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  label?: string | null;
}

export interface PublicStats {
  projects_count: number;
  domain_projects_count: number;
  publications_count: number;
  certifications_count: number;
  experiences_count: number;
  leadership_roles_count: number;
  mentoring_milestones_count?: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}
