/**
 * Typed server-side fetchers for public content, used by Server Components.
 * Each uses Next's fetch-based ISR (`next: { revalidate }`) per
 * docs/ARCHITECTURE.md's rendering strategy — content updated in the admin
 * panel shows up within the revalidate window without a redeploy.
 * Every function fails soft (returns an empty result) so a backend hiccup
 * degrades a section gracefully instead of crashing the whole page.
 */
import type {
  AboutProfile,
  Achievement,
  Certification,
  Education,
  Experience,
  LeadershipRole,
  Paginated,
  Project,
  Publication,
  PublicStats,
  Recommendation,
  Skill,
  TimelineEvent,
} from "@/types/content";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function fetchJson<T>(path: string, revalidate: number, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

const EMPTY_PAGE = <T,>(): Paginated<T> => ({ items: [], total: 0, page: 1, page_size: 20, pages: 1 });

export const getPublicStats = () => fetchJson<PublicStats>("/stats", 300, {} as PublicStats);

export const getAbout = () =>
  fetchJson<AboutProfile>("/about", 300, {
    full_name: "",
    headline: "",
    short_intro: "",
    bio_markdown: "",
  } as AboutProfile);

export const getProjects = (query: string) => fetchJson<Paginated<Project>>(`/projects${query}`, 120, EMPTY_PAGE<Project>());

export const getProjectBySlug = (slug: string) =>
  fetchJson<Project | null>(`/projects/${slug}`, 120, null);

export const getExperiences = (query = "") => fetchJson<Paginated<Experience>>(`/experiences${query}`, 300, EMPTY_PAGE<Experience>());

export const getPublications = (query = "") => fetchJson<Paginated<Publication>>(`/publications${query}`, 300, EMPTY_PAGE<Publication>());

export const getPublicationBySlug = (slug: string) => fetchJson<Publication | null>(`/publications/${slug}`, 300, null);

export const getCertifications = (query = "") => fetchJson<Paginated<Certification>>(`/certifications${query}`, 300, EMPTY_PAGE<Certification>());

export const getAchievements = (query = "") => fetchJson<Paginated<Achievement>>(`/achievements${query}`, 300, EMPTY_PAGE<Achievement>());

export const getEducation = () => fetchJson<Education[]>("/education", 600, []);

export const getSkills = (query = "") => fetchJson<Skill[]>(`/skills${query}`, 600, []);

export const getTimeline = (query = "") => fetchJson<Paginated<TimelineEvent>>(`/timeline${query}`, 300, EMPTY_PAGE<TimelineEvent>());

export const getLeadership = (query = "") => fetchJson<Paginated<LeadershipRole>>(`/leadership${query}`, 300, EMPTY_PAGE<LeadershipRole>());

export const getRecommendations = (query = "") => fetchJson<Paginated<Recommendation>>(`/recommendations${query}`, 300, EMPTY_PAGE<Recommendation>());
