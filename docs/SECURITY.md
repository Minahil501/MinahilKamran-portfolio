# Security

## Principle

The frontend hiding `/admin` is **not** security. Every guarantee below is enforced by the backend, independent of what the frontend does or doesn't render.

## Authentication

- **Password storage**: Argon2id via `passlib`/`argon2-cffi`. No plaintext, no reversible encryption, no legacy MD5/SHA1.
- **JWT**: short-lived access token (default 30 min, `HS256`, signed with `JWT_SECRET_KEY` from env) returned in the login response body and held client-side in memory (React context) — not `localStorage` (mitigates XSS token theft). Longer-lived refresh token (14 days) issued as an **httpOnly, Secure, SameSite=Strict** cookie, never readable by JS. `/api/v1/auth/refresh` reads that cookie to mint a new access token; `/api/v1/auth/logout` clears it.
- **Single admin account**: created via a one-off backend script, not a public registration endpoint. No public sign-up route exists anywhere in the API.

## Authorization

- `get_current_admin_user` FastAPI dependency decodes/validates the JWT, loads the admin user, checks `is_active`; any admin-only router endpoint declares it as a dependency. FastAPI's dependency injection means this can't be "forgotten silently" the way an ad hoc `if not user: raise` sprinkled inline could be — each protected router explicitly lists the dependency at the router or route level, and a lint/test rule (see below) checks every mutating route on protected resources includes it.
- **Public routers never import the admin dependency and never accept unpublished rows** — the repository method used by public routes hardcodes `WHERE is_published = true`, so even a bug in the router layer can't leak drafts; the query itself can't return them.
- Automated test (`tests/test_route_protection.py`) iterates the OpenAPI schema at CI time and asserts every `POST`/`PUT`/`PATCH`/`DELETE` route under `/api/v1/{content-resources}` requires the security scheme — a regression (someone adding a new resource and forgetting the dependency) fails CI instead of shipping.

## Input validation

- Every request body validated by a Pydantic schema (type, length limits, enum membership, URL format via `AnyUrl`, date ordering checks via model validators e.g. `end_date >= start_date`).
- File uploads never accepted as raw multipart to the backend — uploads go directly browser→Cloudinary via signed params (see `ARCHITECTURE.md`), so the backend never parses untrusted binary payloads; it only validates the *metadata* Cloudinary returns (resource type, size, format) before persisting a `media` row.
- Contact form: required-field validation, email format validation, message length caps, a hidden honeypot field (bots fill it, humans don't — silently drop submissions that fill it), and rate limiting (below).

## Rate limiting

`slowapi` (Starlette/FastAPI-compatible token-bucket limiter), keyed by client IP:
- `POST /api/v1/auth/login`: 5/minute — brute-force mitigation.
- `POST /api/v1/contact`: 3/hour — spam mitigation.
- Global default: 120/minute per IP across all other routes as a baseline.
429 responses use the standard error envelope from `API.md`.

## CORS

`CORS_ORIGINS` is an explicit allowlist (production frontend domain + `localhost:3000` in dev) — never `*` — set via env var, read by FastAPI's `CORSMiddleware` at startup. Credentials (`allow_credentials=True`) only combined with an explicit origin list, never a wildcard, per browser CORS spec requirements anyway.

## Secrets

- All secrets (`JWT_SECRET_KEY`, `DATABASE_URL`, `CLOUDINARY_API_SECRET`) live in platform env vars (Render/Vercel dashboards) and local `.env` (gitignored) — never committed, never in frontend bundles. `.env.example` documents required keys with placeholder values only. The two copies (dashboard + local `.env`) are updated by hand and can drift — see `docs/DEPLOYMENT.md#redeploying--rotating-a-secret-later`.
- `JWT_SECRET_KEY` generated with a cryptographically random 64+ character value, rotated by redeploying with a new value (invalidates all sessions, acceptable for a single-admin system if ever needed). It was in fact found still set to its `.env.example` placeholder text at one point during this project's life and rotated — worth a periodic check that it hasn't regressed.

## Transport & headers

- HTTPS enforced in production (Vercel and Render both terminate TLS at their edge by default). The backend itself does **not** add its own `http→https` redirect — that's handled entirely by the hosting platforms' TLS termination, not backend middleware.
- Security headers actually implemented via middleware (`backend/app/main.py`): `Strict-Transport-Security` (production only), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (admin panel should never be iframed), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geolocation all disabled). Frontend headers (`frontend/next.config.mjs`) mirror the HSTS/X-Frame-Options/Permissions-Policy set. **No `Content-Security-Policy` is set on either side** — deliberately deferred, since the frontend's public components rely heavily on inline `style={{...}}`, which a CSP without `unsafe-inline` style-src would break sitewide. Revisit if those are ever migrated to CSS classes.

## Error handling

- Unhandled exceptions return a generic `500` with a request-id the owner could ask about; full stack traces logged server-side only, never returned to the client (prevents leaking internals like DB structure or file paths).
- 401 vs 403 used correctly (401 = not authenticated at all, 403 = authenticated but not authorized) so the frontend can distinguish "log in again" from "you can't do that."

## What's explicitly out of scope for v1 (and why that's OK)

- Multi-factor auth — single admin, JWT + strong password + rate-limited login is a reasonable baseline for a personal portfolio CMS; documented here as a natural future addition if desired, not silently forgotten.
- WAF/DDoS-specific infra — relies on the hosting platforms' baseline protections (Vercel/Render edge) at this traffic scale.
- Automated dependency vulnerability scanning — recommended to enable via GitHub's built-in Dependabot alerts on the repo once pushed (zero-config, worth turning on immediately, not something this build needs to hand-roll).
