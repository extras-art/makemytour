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

- User approved Bolt Hosting preparation with strict constraints: preserve all pages/components/Redux/services/auth/booking/styling; no backend, DB, Docker, Flyway, or GitHub main-branch changes.
- Root `package.json` build command installs deps and builds `frontend/` app (Bolt Hosting builds from root); root `package-lock.json` deleted (was empty placeholder).
- `output: "standalone"` kept — build works with it.
- `frontend/.env.production` sets `NEXT_PUBLIC_API_URL=https://makemytour-wgfh.onrender.com` (Bolt Hosting has no env-var UI; build-time only). **Note: this file was lost once during a dependency upgrade and had to be recreated — verify it exists after any dependency changes.**
- **Next.js upgraded 15.1.4 → 15.1.12 (patch-level, same major)** after first deployment failed: four pages (`/flights/billing`, `/flights/passenger-details`, `/flights/seat-selection`, `/hotels/guest-details`) hit the known Next.js 15.1.4 prerendering invariant ("Expected workStore to exist…"), more likely on Bolt's build machines (logs showed wasm SWC fallback instead of native compiler). No app code changes were needed or made; build then passed 3 clean runs (all 20 routes) with backend URL confirmed baked into the client bundle.
- Build has still **not succeeded on Bolt Hosting itself** — only locally; publish retry pending.
- Backend CORS (Render env `CORS_ALLOWED_ORIGINS`) currently allows only `localhost:3000` — published `bolt.host` URL will need adding there (dashboard settings, not code) if data fails to load.

## Open questions & assumptions

- Assumption: 15.1.12 fixes the prerendering failure on Bolt's build machines — unverified until republish succeeds.
- CORS is assumed the only cross-origin issue; no other env vars identified.
- SSE (live flight status) behavior behind Bolt Hosting proxy is unverified.