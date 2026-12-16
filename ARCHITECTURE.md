# System Architecture

This document describes the **actual implemented architecture** discovered in the repository, clearly distinguishing between **Implemented**, **Partially Implemented**, **Planned**, and **Not Implemented** components.

---

## 1. System Overview

The platform consists of two independently deployable applications backed by one PostgreSQL database, completely isolated from the existing Photo Booth SaaS application.

```mermaid
flowchart LR
    Browser["User / Admin Browser"] -->|"HTTPS / Vite SPA"| Frontend["React 19 + Vite Frontend"]
    Frontend -->|"REST JSON (/api/v1/*) + Cookies + CSRF"| Backend["FastAPI Backend"]
    Frontend -.->|"External Links (VITE_SAAS_*)"| SaaS["Existing Photo Booth SaaS (Separate App)"]
    Backend -->|"SQLAlchemy Async + asyncpg"| DB["PostgreSQL / Supabase Postgres"]
    Backend -.->|"aiosmtplib (Optional)"| SMTP["SMTP Email Provider"]
```

### Separation from Existing SaaS
- **Implemented:** The frontend links to the existing SaaS only via environment variables (`VITE_SAAS_APP_URL`, `VITE_SAAS_SIGNUP_URL`, `VITE_SAAS_LOGIN_URL`, `VITE_SAAS_DEMO_URL` in `frontend/src/lib/config.ts`).
- **Implemented:** Zero SaaS models, endpoints, auth, or tenant tables exist in `backend/`.

---

## 2. Frontend Architecture (`frontend/src/`)

- **Implemented:** React 19 + TypeScript (strict) + Vite 6 + Tailwind CSS v4 (`@theme inline` in `src/styles/index.css`).
- **Implemented:** Client-side routing via `react-router-dom` in `src/app/App.tsx`:
  - Public routes: `/`, `/hardware`, `/hardware/:slug`, `/software`, `/software/apply`, `/events`, `/events/availability`, `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`.
  - Admin routes (wrapped in `AdminGuard` checking `/api/v1/admin/auth/me`): `/admin/login`, `/admin/dashboard`, `/admin/enquiries`, `/admin/enquiries/hardware`, `/admin/enquiries/events`, `/admin/events-calendar`, `/admin/availability`, `/admin/products`, `/admin/settings`.
- **Implemented:** Typed fetch wrapper `apiRequest` (`src/services/apiClient.ts`) with `credentials: "include"` and automatic `X-CSRF-Token` header injection from `pb_csrf_token` cookie on state-changing requests.
- **Implemented:** React Hook Form + Zod validation on `HardwareEnquiryForm` and `EventEnquiryForm` with hidden `website` honeypot field and `ReceiptCard` reference number confirmation.
- **Partially Implemented:**
  - `AdminProductsPage.tsx` implements create, publish/unpublish, and delete, but **does not yet implement an Edit form** for existing products (even though backend `PATCH /api/v1/admin/hardware/products/{id}` exists).
  - `AdminCalendarPage.tsx` `confirmHoldMutation` sends hardcoded placeholder customer/venue strings when confirming a hold instead of a confirmation modal form.

---

## 3. Backend Architecture (`backend/app/`)

- **Implemented:** Modular FastAPI application (`app/main.py`) with layered domain separation:
  - `api/v1/endpoints/` — Thin HTTP route handlers (`public.py`, `admin_auth.py`, `admin_operations.py`, `admin_events.py`, `admin_hardware.py`).
  - `services/` — Business rules, status transition state machines, hold expiry, and transaction boundaries (`auth_service.py`, `availability_service.py`, `enquiry_service.py`).
  - `repositories/` — Async SQLAlchemy 2.x queries (`auth_repo.py`, `enquiry_repo.py`, `event_repo.py`, `hardware_repo.py`).
  - `models/` & `schemas/` — ORM definitions and Pydantic v2 validation/serialization contracts.
  - `dependencies/auth.py` — Session cookie + CSRF validation (`CurrentAdminDep`, `CurrentSessionDep`).
  - `integrations/notifications.py` — `NotificationService` using `aiosmtplib`.

---

## 4. Event Enquiry, Availability & Booking Lifecycle

```mermaid
flowchart TD
    Pub["Public Availability: GET /public/events/availability"] -->|"Returns only date + available/unavailable"| Cal["Public Calendar"]
    Enq["POST /public/enquiries/events"] -->|"Does NOT reserve date"| DB_Enq["enquiries + event_enquiries (status=New)"]
    DB_Enq -->|"Admin reviews"| Hold["POST /admin/events/holds (status=active, expires_at)"]
    Hold -->|"expires_at <= now"| Expired["Auto-marked expired; stops blocking"]
    Hold -->|"advance_verified=true & written_confirmation_issued=true"| Book["POST /admin/events/holds/{id}/confirm -> event_bookings (status=confirmed)"]
    Block["POST /admin/events/blocks"] -->|"Flags pending enquiries on same dates"| Flag["availability_flagged=true"]
```

- **Implemented:** Public availability computes unavailable dates from `event_date_blocks`, non-expired `active` `event_date_holds`, and `confirmed` `event_bookings` in `Asia/Kolkata`.
- **Implemented:** Enquiry submission never reserves a date; if the requested date is already unavailable, `availability_flagged` is set to `True` for admin review.
- **Partially Implemented:** `BoothUnit` table and `booth_unit_id` FKs exist in the schema for future multi-booth expansion, but queries and partial unique indexes currently operate at single-booth (`event_date`) granularity.

---

## 5. Notification Architecture

- **Implemented:** `NotificationService.notify_enquiry_submitted` sends customer acknowledgement and optional admin alert via `aiosmtplib` when `NOTIFICATIONS_ENABLED=true` and `SMTP_HOST` is set.
- **Implemented:** Every attempt (`sent`, `failed`, or `skipped`) is recorded in `notification_logs`. Exceptions are caught so SMTP failures never invalidate a persisted enquiry.
- **Not Implemented:** WhatsApp Business API integration (intentionally out of scope for v1; interface is email-only today).

---

## 6. Deployment Architecture

- **Implemented (Configuration Ready):**
  - **Single-Project Vercel Services (`vercel.toml`)**:
    - `web` service: `frontend/` (`framework = "vite"`), built to static `dist/`.
    - `api` service: `backend/` (`framework = "fastapi"`, `entrypoint = "app.main:app"`), routed via `/api/(.*)` while `/(.*)` routes to `web`.
    - Frontend uses relative same-origin `/api/v1/*` requests (`VITE_API_BASE_URL` empty), keeping HTTP-only `SameSite=Lax` admin cookies on one origin.
  - **Database**: PostgreSQL / Supabase Postgres (`alembic upgrade head` + RLS enabled in `0002_supabase_rls`). On Vercel (`VERCEL=1`), SQLAlchemy uses `NullPool` with Supabase Transaction Pooler (port `6543`).
- **Not Implemented:** Live Vercel project linking/provisioning, Vercel Firewall global rate-limit rules, and live SMTP configuration.
