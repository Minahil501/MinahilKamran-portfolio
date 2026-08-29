/**
 * Access token lives in memory only (module-level variable), never
 * localStorage/sessionStorage — mitigates XSS token theft, per
 * docs/SECURITY.md#authentication. It's lost on hard refresh by design;
 * AuthProvider (components/admin/AuthProvider.tsx) silently calls
 * /auth/refresh (using the httpOnly refresh cookie) on mount to recover it.
 */
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}
