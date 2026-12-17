# Project Status

**Last Audited:** 2026-12-17  
**Current Phase:** Phase 6 — Parent Website Brand & SaaS Synchronization (Implemented Locally)  
**Overall Readiness Verdict:** **Ready for Staging/Preview Push (`framethefit.vercel.app`)** — P0 hardware driver boundary wording, P1 parent software benefit copy, Contact SaaS cross-navigation card, P2 `<link rel="canonical">` + Organization JSON-LD, and explicit pending legal fields are implemented in the Parent repo. Pending before full commercial launch: manual DB update of existing `FTF Signature Oval Booth` `software_compatibility` in Supabase, owner legal entity details, and admin edit/hold-confirm modals.

---

## 1. Feature & Module Status

| Area | Status | Notes |
|---|---|---|
| Project-scoped skills & `.agents/` rules | DONE | 7 skills in `.agents/skills/`, `skills-lock.json`, `project-engineering-standards.md`, root `AGENTS.md` |
| Backend virtual environment (`backend/.venv`) | DONE | Python 3.12, `pyproject.toml`, `requirements.lock` |
| PostgreSQL schema & Alembic migrations | PARTIAL | `0001_initial` & `0002_supabase_rls` + `supabase_initial_setup.sql` verified via `--sql`; **NEEDS VERIFICATION** against a live PostgreSQL / Supabase instance |
| Admin authentication & session/CSRF | PARTIAL | Argon2id, HTTP-only cookie, CSRF token, login rate limiter implemented; lacks production startup guard on default `SECRET_KEY` and cross-origin `SameSite=None` config option |
| Admin bootstrap / seed script | PARTIAL | `backend/scripts/seed.py` is idempotent, but falls back to hardcoded `"ChangeMe123!"` if `ADMIN_BOOTSTRAP_PASSWORD` is unset and does not load `.env` directly |
| Hardware division (public + admin) | PARTIAL | Public list/detail + enquiry form + admin create/publish/delete work; **Admin Edit UI** for existing products is missing in `AdminProductsPage.tsx` |
| Software (SaaS) marketing division | DONE | Marketing pages `/software` and `/software/apply` use `VITE_SAAS_*` env vars with safe fallback; zero SaaS backend coupling |
| Event Services & public availability | DONE | Landing page, IST public availability calendar (`available`/`unavailable` only), enquiry form, no auto-reservation |
| Event admin calendar (blocks/holds/bookings) | PARTIAL | Blocks, holds, expiry, and conflict prevention work; `AdminCalendarPage.tsx` `confirmHoldMutation` sends hardcoded placeholder customer/venue fields instead of a confirmation modal |
| Commercial enquiry management & CSV export | PARTIAL | Search, filters, status transitions, notes, activity logs work; CSV export lacks formula-injection (`=`, `+`, `-`, `@`) sanitization |
| Notification service (Email / SMTP) | PARTIAL | `NotificationService` + `notification_logs` implemented and failure-tested via monkeypatch; live SMTP delivery **NEEDS VERIFICATION** |
| SEO, accessibility & responsive layout | PARTIAL | Page titles/descriptions, `robots.txt`, semantic HTML, `min-h-[44px]` targets present; `sitemap.xml` uses relative URLs, no canonical tags/JSON-LD, and live responsive browser verification was blocked by Chrome remote debugging not being enabled |

---

## 2. Known Bugs & Gaps Discovered in Audit

1. **FIXED — Default `SECRET_KEY` & Seed Password Fallbacks**: `Settings.validate_production_security` now rejects the default `SECRET_KEY` in `production`; `seed.py` now loads `.env` and requires `ADMIN_BOOTSTRAP_PASSWORD` (12+ chars) with no hardcoded fallback.
2. **RESOLVED (Same-Origin Vercel) / CONFIGURABLE — Cookie `SameSite`**: Single-project Vercel deployment (`vercel.toml`) puts `web` and `api` on the same origin so `SameSite=Lax` works natively; `COOKIE_SAMESITE` is also configurable in `Settings`.
3. **Medium — Admin Hold Confirmation Placeholder Data**: `frontend/src/pages/admin/AdminCalendarPage.tsx` (`confirmHoldMutation`) still submits placeholder `"Verified Booking"` / `"Confirmed Venue"` strings instead of opening a modal to enter customer/event details.
4. **Medium — Missing Admin Product Edit UI**: `frontend/src/pages/admin/AdminProductsPage.tsx` has no edit form for existing products despite backend `PATCH` support.
5. **FIXED — CSV Formula Injection**: `export_enquiries_csv` in `enquiry_service.py` now neutralizes leading `=`, `+`, `-`, `@`, `\t`, `\r` via `_sanitize_csv_cell`.
6. **FIXED (App-Level) — Booking/Block Overlap Guard**: `availability_service.create_block` now rejects overlapping `confirmed` bookings or `active` holds (`409`). (DB-level exclusion constraint for `event_date_blocks` vs `event_bookings` remains optional future hardening.)
7. **Low — Serverless Rate Limiting & Sitemap**: In-memory `SlidingWindowRateLimiter` is per-instance on Vercel serverless (use Vercel Firewall for global rate limiting); `sitemap.xml` uses relative `<loc>` paths.

---

## 3. Current Test & Verification Status

| Check | Status | Scope & Notes |
|---|---|---|
| `pytest -v` (Backend) | PASSED (5/5) | Uses in-memory `sqlite+aiosqlite` (not live PostgreSQL); SMTP mocked |
| `ruff check app tests` | PASSED | 0 lint errors |
| `mypy app` | PASSED | 0 errors across 33 source files |
| `alembic upgrade head --sql` | PASSED | Validated offline SQL generation for `0001_initial` & `0002_supabase_rls` |
| `npm run lint` (`tsc --noEmit`) | PASSED | 0 TypeScript errors |
| `npm run test` (`vitest run`) | PASSED (3/3) | Uses mocked `publicApi`/`adminApi` |
| `npm run build` | PASSED | Clean Vite production bundle (`dist/`) |
| Live PostgreSQL / Supabase migration | NOT STARTED | Needs `DATABASE_URL` configured |
| Vercel Preview deployment | BLOCKED | `vercel` CLI not installed/authenticated; `.vercel/` and `.git/` not initialized |
| Live browser E2E / responsive visual audit | BLOCKED | Chrome remote debugging was not enabled on local machine |

---

## 4. Immediate Next Priorities

1. **Fix Security & Operational Gaps**: Add production `SECRET_KEY` guard, remove hardcoded seed password fallback + load `.env` in `seed.py`, make cookie `SameSite` configurable for cross-origin prod, add CSV formula sanitization, and add `TrustedHostMiddleware` / security headers.
2. **Complete Admin UI Workflows**: Add Edit Product modal/drawer in `AdminProductsPage.tsx` and proper Hold-to-Booking confirmation modal in `AdminCalendarPage.tsx`.
3. **Live Database Verification**: Run `alembic upgrade head` and `python scripts/seed.py` against a live PostgreSQL / Supabase project and run integration tests against PostgreSQL.
4. **Supply Real Business Assets & Env Config**: Configure SMTP credentials (`backend/.env`) and replace placeholder hardware specs/images with final studio photography (`VITE_SAAS_*` URLs are now configured for `https://framethefit.vercel.app`).
