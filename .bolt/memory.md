# Project memory

## Product intent & audience

- **MakeMyTour** — travel booking web app (flights, bookings, live flight status via SSE).
- Monorepo: Next.js 15 frontend in `frontend/`, Spring Boot backend on Render (`https://makemytour-wgfh.onrender.com`), data in TiDB accessed only via backend API.
- Goal: deploy **only the existing frontend** on Bolt Hosting; no redesign, no framework migration, no backend or business-logic changes.

## Brand personality & voice

- Inferred: consumer travel product; practical, trustworthy tone. Nothing distinctive established yet.

## Visual design & UX direction

- Next.js 15 App Router; all pages are client components under `src/app` with standard file-based routing.
- No custom server, no middleware, no `next/image` usage.
- All data fetching is client-side (axios) — bookings, auth, flight status, live SSE updates.
- No distinctive visual/style context captured yet.

## Decisions, constraints & rationale

- User approved Bolt Hosting preparation with strict constraints: preserve all pages/components/Redux/services/auth/booking/styling; no backend, DB, Docker, Flyway, or GitHub main-branch changes; keep `output: "standalone"` unless it provably breaks the build (it didn't — build succeeded with it, so it stays).
- Build prep completed (pre-publish, nothing published yet):
  1. **Root `package.json` (new)**: build command installs deps and builds `frontend/` app — required because Bolt Hosting builds from project root.
  2. **`frontend/.env.production` (new)**: sets `NEXT_PUBLIC_API_URL=https://makemytour-wgfh.onrender.com`. Bolt Hosting has no documented env-variable UI, so Next.js's built-in production env file was used (build-time only, no API logic change). User preferred Bolt env vars; not available.
  3. **Root `package-lock.json` deleted**: was an empty placeholder; `frontend/package-lock.json` untouched.
- Verification done: TypeScript check passed; production build succeeded (all 20 routes); Render backend URL confirmed baked into built client bundle (not localhost).
- Backend CORS (Render env `CORS_ALLOWED_ORIGINS`) currently allows only `localhost:3000` — published `bolt.host` URL will need adding there (dashboard settings, not code) if data fails to load.

## Open questions & assumptions

- Not yet published — awaiting user publish and resulting URL (or error report).
- Assumption: Bolt Hosting SSR/Next.js builds from root-level config will succeed at publish time — unverified until then.
- CORS is assumed the only cross-origin issue; no other env vars identified.
- SSE (live flight status) behavior behind Bolt Hosting proxy is unverified.