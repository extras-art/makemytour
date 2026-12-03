# Project memory

## Product intent & audience

- **MakeMyTour** — travel booking web app (flights, bookings, live flight status via SSE).
- Monorepo: Next.js 15 frontend in `frontend/`, Spring Boot backend in `backend/` (already deployed on Render: `https://makemytour-wgfh.onrender.com`), data in TiDB accessed only via backend API.
- Goal: deploy **only the existing frontend** on Bolt Hosting; no redesign, no framework migration (must stay Next.js), no backend or business-logic changes.

## Brand personality & voice

- Inferred: consumer travel product; practical, trustworthy tone. Nothing distinctive established yet.

## Visual design & UX direction

- Next.js 15 App Router; all pages are client components under `src/app` with standard file-based routing.
- No custom server, no middleware, no `next/image` usage (no image-domain config needed).
- All data fetching is client-side (axios) — bookings, auth, flight status, live SSE updates.
- No visual/style context captured yet.

## Decisions, constraints & rationale

- Deployment findings (no code changed yet; user approval pending):
  1. **Monorepo blocker**: Bolt Hosting builds from project root; frontend manifest lives in `frontend/`. Needs a root-level build setup pointing at `frontend/` — no app code changes.
  2. `output: "standalone"` in `frontend/next.config.ts` is Docker-specific; may need removal at publish time if build complains.
  3. Frontend reads `NEXT_PUBLIC_API_URL` with fallback to `http://localhost:4040`; no `.env` exists in `frontend/`. Plan: add `NEXT_PUBLIC_API_URL=https://makemytour-wgfh.onrender.com` before publishing.
  4. Backend CORS (Render env, `CORS_ALLOWED_ORIGINS`) currently allows `localhost:3000` only — the published `bolt.host` URL will likely need to be added there (host settings change, not code).
- Hard constraints from user: preserve all pages, Redux state, services, auth, booking flows, API routes; backend code off-limits.

## Open questions & assumptions

- User has not yet approved the proposed fix steps (root build setup, `.env` addition, optional standalone removal).
- Assumption: Bolt Hosting supports SSR/Next.js builds from a subdirectory via root-level config — unverified until publish attempt.
- Assumption: CORS is the only cross-origin issue; no other env vars besides `NEXT_PUBLIC_API_URL` identified so far.
- SSE (live flight status) behavior behind Bolt Hosting proxy is unverified.