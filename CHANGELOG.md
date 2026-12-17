# Changelog

All notable development runs and changes to this repository are documented here.

---

## 2026-12-17 — AI Engineering Environment Upgrade (Graphify, Ponytail, Workflow Skills, ESLint, Playwright E2E)
- **Purpose:** Upgrade the parent repository's AI engineering intelligence, codebase navigation, static boundary checks, and browser E2E testing using `PARENT_WEBSITE_ENGINEERING_KNOWLEDGE_HANDOFF.md` without altering application architecture or SaaS separation.
- **Files Created:** `.graphifyignore`, `graphify-out/query.py`, `.agents/rules/ponytail.md`, `.agents/skills/{feature-development,database-changes,debugging,production-check,ui-development,security-audit}/SKILL.md`, `frontend/eslint.config.js`, `frontend/playwright.config.ts`, `frontend/tests/e2e_journeys.spec.ts`.
- **Files Updated:** `AGENTS.md` (Source-of-Truth hierarchy, rejected patterns, Ponytail/Graphify/Playwright gates), `.gitignore` (Playwright outputs), `frontend/package.json` (`tsc -p tsconfig.app.json --noEmit && eslint src`, `test:e2e`), `frontend/src/pages/HardwarePage.tsx` (fixed missing `appConfig` import caught by Playwright E2E + `tsc -p tsconfig.app.json`), `docs/TESTING.md`.
- **Verification:** Rebuilt Graphify cleanly (`103` files, `813` nodes, `1368` edges, `75` communities vs. `645` `.venv`/skill-polluted files); verified `npm run lint`, `npm run test` (3/3), `npm run build`, `npm run test:e2e` (5/5 Chromium tests with mocked `/api/v1/*`), and backend `pytest` (6/6), `ruff`, `mypy`.

---

## 2026-12-17 — Phase 6: Parent Website Brand & SaaS Synchronization
- **Purpose:** Align the Parent website (`framethefit.vercel.app`) with `Frame The Fit Software` (`framethefitapp.vercel.app`) per `docs/audits/CROSS_WEBSITE_BRAND_AND_PRODUCT_SYNC_AUDIT.md`.
- **Files Changed:**
  - `frontend/src/pages/HardwarePage.tsx`, `frontend/src/pages/HardwareDetailPage.tsx`, `backend/scripts/seed.py`: Clarified physical camera/printer bay support vs. SaaS webcam-bridge & OS print-dialog integration (no direct USB tethering or native printer drivers).
  - `frontend/src/pages/SoftwarePage.tsx`, `frontend/src/pages/HomePage.tsx`: Replaced low-level technical jargon (`IndexedDB`, `Canvas 2D`, `7-day soft-delete`) with customer-facing benefits and added direct links to `framethefitapp.vercel.app/features`.
  - `frontend/src/pages/ContactPage.tsx`, `frontend/src/pages/AboutPage.tsx`: Added integrated `Frame The Fit Software` cross-navigation card on `/contact` and unified division naming on `/about`.
  - `frontend/src/hooks/useDocumentMeta.ts`, `frontend/index.html`: Added dynamic `<link rel="canonical">` per route and `Organization` JSON-LD.
  - `frontend/src/pages/PrivacyPolicyPage.tsx`, `frontend/src/pages/TermsPage.tsx`: Explicitly listed pending owner-input legal fields without fabricating details.
- **Note:** Production Supabase `hardware_products` record was not modified; requires manual update or re-seed.

---

## 2026-12-17 — Cross-Website Brand, Product & Customer-Journey Synchronization Audit + Ponytail Skills
- **Purpose:** Install `ponytail` skills (`ponytail`, `ponytail-review`, `ponytail-audit`) into `.agents/skills/` and perform a read-only audit comparing live `https://framethefit.vercel.app/` (Parent) and `https://framethefitapp.vercel.app/` (SaaS).
- **Files Created/Updated:**
  - Created `docs/audits/CROSS_WEBSITE_BRAND_AND_PRODUCT_SYNC_AUDIT.md` (scoring, page-by-page audits, comparison matrix, brand architecture, P0–P2 plan, and scoped CLI prompts).
  - Updated `PROJECT_STATUS.md` and `CHANGELOG.md` to record audit findings (zero source code modified).

---

## 2026-12-17 — Strict Enquiry Form Validation (Frontend + Backend)
- **Purpose:** Harden validation on Hardware & Event enquiry forms (`HardwareEnquiryForm.tsx`, `EventEnquiryForm.tsx`, `backend/app/schemas/enquiry.py`).
- **Changes:** Enforced 10–15 digit phone/WhatsApp format, trimmed non-blank letter checks on names/cities/states, blocked past IST event dates, enabled `onBlur` validation, synced async `products` `<select>` default in `HardwareEnquiryForm`, and expanded Vitest assertions.
- **Verified:** `pytest` (6/6), `ruff`, `mypy`, `tsc --noEmit`, `vitest` (3/3), `vite build`.

---

## 2026-12-17 — Fix SPA Nested-Route 404 on Vercel (`frontend/vercel.json`)
- **Purpose:** Fix 404 on direct/refreshed nested React routes (e.g. `/hardware`) on `https://photoboothwebsite.vercel.app/`.
- **Files Changed:** Added `frontend/vercel.json` with SPA rewrite `/(.*) -> /index.html` for the `web` Vite service.

---

## 2026-12-16 — Phase 5: Vercel Preview Readiness Check (Blocked on CLI/Auth)
- **Purpose:** Verify Vercel Services configuration, CLI authentication, Git linkage, and deploy a Preview build.
- **Outcome:** `vercel.toml`, `backend/pyproject.toml`, and `frontend/package.json` verified clean with no conflicting `vercel.json`. Preview deployment did not run because `vercel` CLI is not installed/authenticated, `.vercel/` is not linked, and `.git/` is not initialized. No production or preview database was modified.

---

## 2026-12-16 — Phase 4: Single-Project Vercel Services Deployment & Security Remediation
- **Purpose:** Configure the existing React + FastAPI application for single-project Vercel deployment using Vercel Services (`vercel.toml`) and remediate Phase 2 audit security blockers.
- **Files Changed:**
  - Added `vercel.toml` (`[services.web]` at `frontend/`, `[services.api]` at `backend/` with `entrypoint = "app.main:app"`, and `/api/(.*)` / `/(.*)` rewrites).
  - `backend/pyproject.toml`: Added `[tool.vercel] entrypoint = "app.main:app"`.
  - `backend/app/main.py`: Added `/api/health` route alongside `/health` for Vercel `/api/*` routing.
  - `backend/app/core/database.py`: Added `NullPool` when `VERCEL=1`.
  - `backend/app/core/config.py`: Added `COOKIE_SAMESITE` and production `SECRET_KEY` validation (`validate_production_security`).
  - `backend/app/api/v1/endpoints/admin_auth.py`: Use `settings.COOKIE_SAMESITE`.
  - `backend/scripts/seed.py` & `backend/.env.example`: Removed hardcoded `ChangeMe123!` fallback; `seed.py` now loads `.env` and requires `ADMIN_BOOTSTRAP_PASSWORD` (12+ chars).
  - `backend/app/services/enquiry_service.py`: Added `_sanitize_csv_cell` to neutralize CSV formula injection.
  - `backend/app/services/availability_service.py`: `create_block` now rejects overlapping confirmed bookings or active holds (`409`).
  - `backend/tests/test_api.py`: Added `test_vercel_health_csv_sanitization_block_conflict_and_prod_secret`.
  - Updated `docs/DEPLOYMENT.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `PROJECT_STATUS.md`, `docs/SECURITY.md`, `docs/DATABASE.md`.

---

## 2026-12-16 — Align Software Marketing Content & External URLs with Live SaaS (`framethefit.vercel.app`)
- **Purpose:** Research the live SaaS deployment (`https://framethefit.vercel.app/`) and align `/software` and homepage Software Overview copy plus `VITE_SAAS_*` environment URLs.
- **Files Changed:**
  - `frontend/.env`, `frontend/.env.example`: Set `VITE_SAAS_APP_URL`, `VITE_SAAS_SIGNUP_URL`, `VITE_SAAS_LOGIN_URL`, `VITE_SAAS_DEMO_URL` to `https://framethefit.vercel.app*`.
  - `frontend/src/pages/SoftwarePage.tsx`, `frontend/src/pages/HomePage.tsx`: Updated copy to reflect verified SaaS capabilities (Multi-Tenant Studio Cloud & Kiosk OS, separated Blueprints & Event Skins, 300 DPI Canvas compositing, Photo/GIF/Boomerang modes, Offline IndexedDB & Auto-Sync Outbox, 6-digit Attendant PIN, 7-day Trash, and Enquiry-Led pricing).
  - `PROJECT_STATUS.md`: Updated external SaaS URL status.

---

## 2026-12-16 — Rebrand to "Frame The Fit" & Custom Logo Integration
- **Purpose:** Update the parent-brand name to **Frame The Fit** and integrate the uploaded **FTF** monogram logo (`frontend/public/logo.png`) across public and admin UIs.
- **Files Changed:**
  - Added `frontend/public/logo.jpg`; updated `frontend/index.html` (title, Open Graph, favicon), `frontend/src/lib/config.ts`, `PublicLayout.tsx`, `AdminLayout.tsx`, `AdminLoginPage.tsx`, `ContactPage.tsx`, `AdminCalendarPage.tsx`, `HardwareEnquiryForm.tsx`, `frontend/.env`, `frontend/.env.example`, `frontend/src/test/app.test.tsx`.
  - Updated `backend/app/core/config.py`, `backend/.env`, `backend/.env.example`, `backend/scripts/seed.py`, `backend/tests/conftest.py`, `backend/tests/test_api.py`, `README.md`, `docs/DEPLOYMENT.md`.
- **Tests Executed:** Re-running backend (`pytest`, `ruff`, `mypy`) and frontend (`npm run lint`, `npm run test`, `npm run build`) after edits.

---

## 2026-12-14 — Project-Scoped Cloudflare, Supabase & Graphify Skills + Codebase Mapping
- **Purpose:** Install Cloudflare security/performance, Supabase Postgres, and Graphify skills locally in `.agents/skills/` and map the repository with Graphify.
- **Skills Added (`skills-lock.json`):**
  - `cloudflare/skills`: `cloudflare`, `cloudflare-one`, `turnstile-spin`, `web-perf`
  - `supabase/agent-skills`: `supabase-postgres-best-practices`
  - `graphify-labs/graphify`: `graphify`
- **Graphify Output:** Generated `graphify-out/graph.json`, `graphify-out/graph.html`, and `graphify-out/GRAPH_REPORT.md` via `graphify update .` (645 files, 7,214 nodes, 13,740 edges, 548 communities; includes `.agents/skills/` files).

---

## 2026-12-14 — Phase 2: Read-Only Production Readiness Audit & Documentation System
- **Purpose:** Conduct a read-only audit of the repository and establish a permanent documentation and CLI instruction system.
- **Documentation Created:**
  - Root `AGENTS.md`, `ARCHITECTURE.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`, `DECISIONS.md`, `RUNBOOK.md`.
  - Supporting docs: `docs/API.md`, `docs/DATABASE.md`, `docs/SECURITY.md`, `docs/TESTING.md`.
- **Application Code Changes:** None (strictly read-only audit).
- **Findings Recorded:** Documented security/config gaps (dev `SECRET_KEY` fallback, seed password fallback, `SameSite=Lax` cross-origin limitation, CSV formula injection), partial admin UI workflows (missing product edit UI, hardcoded hold-confirm payload), and test coverage gaps (SQLite test DB vs live PostgreSQL).

---

## 2026-12-14 — Supabase Postgres Migration & Pooler Support
- **Purpose:** Prepare backend database connection and migrations for a new Supabase project.
- **Files Changed:**
  - `backend/app/core/database.py` (`normalize_async_db_url` for `postgresql://`/`postgres://`, `sslmode=require`, and port `6543` `statement_cache_size=0`).
  - `backend/migrations/env.py` (uses `normalize_async_db_url`).
  - `backend/migrations/versions/0002_enable_rls_for_supabase.py` (enables RLS on all 15 `public` tables).
  - `backend/migrations/supabase_initial_setup.sql`, `backend/.env.example`, `docs/DEPLOYMENT.md`, `.agents/rules/project-engineering-standards.md`.
- **Tests Executed:**
  - `alembic upgrade head --sql`: Passed (`0001_initial` + `0002_supabase_rls`).
  - `pytest -v`: 5 passed.
  - `ruff check app tests`: Passed.
  - `mypy app`: Passed (33 files).

---

## 2026-12-14 — Initial Platform Implementation (Phase 1)
- **Purpose:** Build the parent-brand React + TypeScript + FastAPI + PostgreSQL application from scratch.
- **Modules Implemented:**
  - Project-scoped agent skills (`.agents/skills/`, `skills-lock.json`) and `.agents/rules/project-engineering-standards.md`.
  - Backend (`backend/`): FastAPI app, SQLAlchemy 2.x models, Alembic `0001_initial_schema`, Pydantic v2 schemas, repositories, services (hardware, enquiries, availability, auth, notifications), and `scripts/seed.py`.
  - Frontend (`frontend/`): Tailwind CSS v4 Luxury Noir + Ink-on-Bone design system, public routes (`/`, `/hardware`, `/hardware/:slug`, `/software`, `/software/apply`, `/events`, `/events/availability`, `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`), and admin console (`/admin/*`).
- **Bugs Fixed During Implementation:**
  - Fixed `backend/app/api/v1/endpoints/admin_hardware.py` `MissingGreenlet` on `updated_at` after `db.commit()` by re-fetching product.
  - Fixed `backend/app/core/config.py` `pydantic-settings` `CORS_ORIGINS` `.env` parsing using `NoDecode`.
  - Fixed `frontend/package.json` build script (`tsc --noEmit && vite build`) and added `frontend/src/vite-env.d.ts`.
- **Tests Executed:**
  - Backend: `pytest -v` (5/5 passed on in-memory SQLite), `ruff check` (passed), `mypy app` (passed).
  - Frontend: `npm run lint` (passed), `npm run test` (3/3 passed), `npm run build` (passed).
- **Known Limitations:** Live PostgreSQL/Supabase migration, live SMTP delivery, and live Chrome browser verification remain unexecuted.
