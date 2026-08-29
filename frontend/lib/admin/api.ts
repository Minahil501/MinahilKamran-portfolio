/**
 * Generic CRUD calls for any ResourceConfig — mirrors the backend's generic
 * factory (backend/app/api/v1/factory.py) so the frontend needs one code
 * path for 10 resources instead of one per resource.
 */
import { api } from "@/lib/api-client";
import type { Paginated } from "@/types/content";
import type { ResourceConfig } from "@/types/admin";

// Skills has no draft/publish state, so its router exposes a single GET ""
// (see backend/app/api/v1/routers/skills.py) rather than a separate
// GET /admin — every other generic-CRUD resource has both.
const NO_SEPARATE_ADMIN_LIST = new Set(["skills"]);

export async function listAdmin<T>(
  config: ResourceConfig,
  params: Record<string, string | number | boolean | undefined> = {}
): Promise<T[]> {
  const path = NO_SEPARATE_ADMIN_LIST.has(config.key) ? config.apiPath : `${config.apiPath}/admin`;

  if (NO_SEPARATE_ADMIN_LIST.has(config.key)) {
    // Skills returns a plain array, not a Paginated envelope.
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined) query.set(k, String(v));
    const qs = query.toString();
    return api.get<T[]>(`${path}${qs ? `?${qs}` : ""}`, undefined, true);
  }

  const result = await api.get<Paginated<T>>(path, { page_size: 100, ...params }, true);
  return result.items;
}

export async function getById<T>(config: ResourceConfig, id: string): Promise<T> {
  return api.get<T>(`${config.apiPath}/id/${id}`, undefined, true);
}

export async function createResource<T>(config: ResourceConfig, data: Record<string, unknown>): Promise<T> {
  return api.post<T>(config.apiPath, data, true);
}

export async function updateResource<T>(config: ResourceConfig, id: string, data: Record<string, unknown>): Promise<T> {
  return api.put<T>(`${config.apiPath}/${id}`, data, true);
}

export async function patchResource<T>(config: ResourceConfig, id: string, data: Record<string, unknown>): Promise<T> {
  return api.patch<T>(`${config.apiPath}/${id}`, data, true);
}

export async function deleteResource(config: ResourceConfig, id: string): Promise<void> {
  await api.delete(`${config.apiPath}/${id}`, true);
}
