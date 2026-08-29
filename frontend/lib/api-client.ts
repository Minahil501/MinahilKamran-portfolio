/**
 * Typed fetch wrapper. Public calls need no auth; admin calls attach the
 * in-memory access token (see lib/auth.ts — never localStorage, per
 * docs/SECURITY.md). Thrown errors carry the backend's error envelope
 * (docs/API.md#conventions) so callers can show field-level messages.
 */
import { getAccessToken, setAccessToken } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

// A logged-in admin should stay logged in until they explicitly log out —
// the access token is short-lived (30 min), but as long as the httpOnly
// refresh cookie is valid we silently mint a new one on a 401 and retry,
// so a long-open tab never dead-ends mid-session. One refresh in flight at
// a time so concurrent requests don't each trigger their own.
let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    })
      .then(async (res) => {
        if (!res.ok) return false;
        const body = await res.json();
        setAccessToken(body.access_token);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export class ApiError extends Error {
  status: number;
  code: string;
  fieldErrors: Record<string, string> | null;

  constructor(status: number, code: string, message: string, fieldErrors: Record<string, string> | null) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
  params?: Record<string, string | number | boolean | undefined | null>;
}

function buildQuery(params?: RequestOptions["params"]): string {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth, params, headers, ...rest } = options;
  const url = `${API_URL}${path}${buildQuery(params)}`;

  async function send(): Promise<Response> {
    const finalHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      ...(headers as Record<string, string>),
    };
    if (auth) {
      const token = getAccessToken();
      if (token) finalHeaders["Authorization"] = `Bearer ${token}`;
    }
    return fetch(url, {
      ...rest,
      headers: finalHeaders,
      credentials: auth ? "include" : rest.credentials,
      cache: rest.cache ?? (auth ? "no-store" : undefined),
    });
  }

  let response = await send();

  if (auth && response.status === 401 && !path.startsWith("/auth/")) {
    const refreshed = await refreshAccessToken();
    if (refreshed) response = await send();
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await response.json() : null;

  if (!response.ok) {
    const err = body?.error;
    throw new ApiError(
      response.status,
      err?.code || "UNKNOWN_ERROR",
      err?.message || "Something went wrong",
      err?.field_errors || null
    );
  }

  return body as T;
}

export const api = {
  get: <T>(path: string, params?: RequestOptions["params"], auth = false) =>
    apiFetch<T>(path, { method: "GET", params, auth }),
  post: <T>(path: string, data?: unknown, auth = false) =>
    apiFetch<T>(path, { method: "POST", body: data !== undefined ? JSON.stringify(data) : undefined, auth }),
  put: <T>(path: string, data?: unknown, auth = false) =>
    apiFetch<T>(path, { method: "PUT", body: JSON.stringify(data), auth }),
  patch: <T>(path: string, data?: unknown, auth = false) =>
    apiFetch<T>(path, { method: "PATCH", body: JSON.stringify(data), auth }),
  delete: <T>(path: string, auth = false) => apiFetch<T>(path, { method: "DELETE", auth }),
};
