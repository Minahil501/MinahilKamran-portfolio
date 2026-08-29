import type { MetadataRoute } from "next";
import { getProjects, getPublications } from "@/lib/content-api";

const STATIC_ROUTES = [
  "",
  "/projects",
  "/research",
  "/experience",
  "/timeline",
  "/certifications",
  "/achievements",
  "/education",
  "/leadership",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const [projects, publications] = await Promise.all([
    getProjects("?page_size=100"),
    getPublications("?page_size=100"),
  ]);

  const staticEntries = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  const projectEntries = projects.items.map((p) => ({
    url: `${siteUrl}/projects/${p.slug}`,
    lastModified: new Date(),
  }));

  const publicationEntries = publications.items.map((p) => ({
    url: `${siteUrl}/research/${p.slug}`,
    lastModified: new Date(),
  }));

  return [...staticEntries, ...projectEntries, ...publicationEntries];
}
