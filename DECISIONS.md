# Architectural & Business Decisions (ADR Log)

---

## ADR-001: Parent Website Remains Separate from Existing SaaS Application
- **Date:** 2026-12-14
- **Status:** Active
- **Context:** The Photo Booth SaaS product already exists as an independently deployed application.
- **Decision:** Do not implement SaaS authentication, tenant provisioning, studio dashboards, billing, kiosk routes, or guest sharing in this repository. Connect the `/software` marketing division exclusively via configurable external URLs (`VITE_SAAS_*`).
- **Reasoning:** Prevents duplicate engineering, avoids conflicting tenant/auth databases, and keeps the marketing site resilient if the SaaS app is temporarily unavailable.
- **Alternatives Considered:** Rebuilding SaaS onboarding endpoints locally (rejected as out of scope and brittle).
- **Consequences:** All `/software` and `/software/apply` CTAs rely on `VITE_SAAS_*` environment variables being populated before production launch.

---

## ADR-002: FastAPI-Only Database Access (No Browser-Side DB / Supabase Client)
- **Date:** 2026-12-14
- **Status:** Active
- **Context:** Commercial enquiry data, internal notes, and private event blocks must not be exposed to browsers; PostgreSQL (or Supabase Postgres) is used for persistence.
- **Decision:** All database reads and writes go through FastAPI (`/api/v1/*`). Even when using Supabase as the PostgreSQL host, `@supabase/supabase-js` is not used and RLS is enabled on `public` tables (`0002_supabase_rls`) to block direct PostgREST access.
- **Reasoning:** Centralizes validation, rate limiting, honeypot spam checks, CSRF protection, and privacy filtering in one backend boundary.
- **Alternatives Considered:** Direct browser-to-Supabase queries with RLS policies (rejected to avoid leaking business logic and private availability rules).
- **Consequences:** Frontend communicates solely via `frontend/src/services/apiClient.ts`.

---

## ADR-003: Lead-First Sales Model & Manual Advance Verification
- **Date:** 2026-12-14
- **Status:** Active
- **Context:** Hardware builds require custom configuration quotes, and event bookings in India require advance verification before locking dates.
- **Decision:** Hardware and Event enquiries generate a reference number (`HW-*` / `EV-*`) without creating orders, processing payments, or reserving event dates. Event bookings can only be confirmed by an admin when both `advance_verified=True` and `written_confirmation_issued=True`.
- **Reasoning:** Prevents premature date locking from unverified enquiries and keeps payment verification manual.
- **Alternatives Considered:** Instant online checkout / auto-reservation (rejected as out of scope).
- **Consequences:** Enquiries submitted for dates that later become unavailable are retained and flagged (`availability_flagged=True`) for admin follow-up.

---

## ADR-004: Minimal Public Event Availability & Asia/Kolkata Business Dates
- **Date:** 2026-12-14
- **Status:** Active
- **Context:** Public visitors need to check available event dates without seeing private client names, venues, or internal block reasons.
- **Decision:** `GET /api/v1/public/events/availability` returns only `{ date, status: "available" | "unavailable" }` using `Asia/Kolkata` and PostgreSQL `DATE` columns for all-day event dates, while hold expiries use `TIMESTAMPTZ`. Expired holds are automatically transitioned to `expired` before computing availability.
- **Reasoning:** Protects customer privacy while guaranteeing accurate IST date boundaries.
- **Alternatives Considered:** Exposing `"limited"` or reason tags publicly (rejected to avoid leaking operational details).
- **Consequences:** Single-booth granularity (`event_date` unique partial indexes) is enforced in v1, with `booth_units` table prepared for future multi-booth expansion.

---

## ADR-005: Consolidated Luxury Noir + Ink-on-Bone Design System
- **Date:** 2026-12-14
- **Status:** Active
- **Context:** The existing SaaS design audit (`EXISTING_SAAS_DESIGN_SYSTEM_AUDIT.md`) identified hex drifts and faux-bold serif usage in legacy SaaS screens.
- **Decision:** Consolidate on canonical Tailwind CSS v4 tokens (`#110C07` stage, `#F4F1EA`/`#FCFAF6` bone, `#D6A957` champagne gold, `#7A5B14` bronze, `Instrument Serif` at weight `400` only, `Outfit`, `JetBrains Mono`) in `frontend/src/styles/index.css`.
- **Reasoning:** Keeps the parent brand visually unified with the SaaS product while eliminating legacy inconsistencies.
- **Consequences:** All future UI components must use semantic theme tokens rather than ad-hoc hex values.

---

## ADR-006: Single-Project Vercel Services Deployment (React + FastAPI)
- **Date:** 2026-12-16
- **Status:** Active
- **Context:** The team decided to deploy the existing React/Vite frontend and FastAPI backend as one coordinated Vercel project under one domain rather than splitting frontend and backend across separate hosting providers.
- **Decision:** Use root `vercel.toml` with Vercel Services (`[services.web]` at `frontend/` and `[services.api]` at `backend/` with `entrypoint = "app.main:app"`), routing `/api/(.*)` to `api` and `/(.*)` to `web`. Use relative `/api/v1/*` requests on the frontend, `NullPool` on Vercel (`VERCEL=1`), and Supabase Transaction Pooler (port `6543`).
- **Reasoning:** Eliminates cross-origin cookie/CORS complexity (`SameSite=Lax` works natively on one origin) and provides atomic coordinated deployments and rollbacks.
- **Alternatives Considered:** Separate Vercel frontend + Render/Railway backend (superseded for hosting; `backend/Dockerfile` and local `uvicorn` remain intact for local/container parity).
- **Consequences:** In-memory `SlidingWindowRateLimiter` is per-instance on serverless, so Vercel Firewall rate-limiting rules are required for global rate limiting in production.
