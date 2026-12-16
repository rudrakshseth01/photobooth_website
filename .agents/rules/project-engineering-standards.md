# Project Engineering Standards

## 1. Architecture & Monorepo Boundaries
- **Frontend (`frontend/`)**: React 19, TypeScript (strict), Vite, Tailwind CSS v4 (CSS-first `@theme`), shadcn/ui + Radix UI, React Router, TanStack Query, React Hook Form + Zod, `lucide-react`.
- **Backend (`backend/`)**: Python 3.12+, FastAPI, Pydantic v2, Pydantic Settings, SQLAlchemy 2.x, Alembic, PostgreSQL, pytest, Ruff. Isolated in `backend/.venv/`.
- **API Contract**: All commercial data flows through `/api/v1/*` REST endpoints via a typed frontend API client (`frontend/src/services/`). Never access PostgreSQL directly from the browser.
- **SaaS Boundary**: The existing Photo Booth SaaS is independently deployed. Never rebuild SaaS auth, tenants, billing, kiosk, or guest sharing here. Connect only via `VITE_SAAS_*` environment URLs.

## 2. Naming & Code Organization
- **Frontend**: PascalCase for components (`HardwareCard.tsx`), camelCase for hooks/utilities (`useAvailability.ts`, `apiClient.ts`), kebab-case for routes/slugs. Organize by domain under `src/features/{hardware,software,events,enquiries,admin}/`.
- **Backend**: snake_case for modules, functions, and DB columns; PascalCase for SQLAlchemy models and Pydantic schemas. Domain-layered: `api/v1/endpoints/` (thin HTTP) -> `services/` (business rules & transactions) -> `repositories/` (SQLAlchemy queries) -> `models/` & `schemas/`.
- Never expose SQLAlchemy ORM models directly in API responses; always map to Pydantic response schemas.

## 3. Design System ("Luxury Noir + Ink-on-Bone Editorial")
- **Colours**: Use semantic CSS tokens in `frontend/src/styles/index.css`. Dark stage `#110C07` (`--stage`), deeper stage `#0A0704`, warm bone `#FCFAF6` / `#F4F1EA`, primary champagne gold `#D6A957`, warm gold `#B38A48`, bronze on bone `#7A5B14`.
- **Typography**: `Instrument Serif` (weight 400 regular/italic ONLY — never `font-bold`), `Outfit` (400/500/600), `JetBrains Mono` (400/500, `tabular-nums`, uppercase eyebrows).
- **Primitives**: Single-layer hairline cards (`1px` border, no card-inside-card nesting), `rounded-xl` buttons/inputs (`min-h-[44px]`), `text-base md:text-sm` on inputs.

## 4. Database & Timezone Standards
- **PostgreSQL (Local or Supabase Postgres)** with UUID primary keys, explicit foreign keys, check constraints, and Alembic migrations (`backend/migrations/versions/`).
- **Supabase Postgres**: Connect exclusively from FastAPI via `DATABASE_URL` (`postgresql+asyncpg://...`) using **Session Pooler (port 5432)** or Direct Connection with `?ssl=require`. Never use `@supabase/supabase-js` or expose Supabase keys in `frontend/`.
- **Core Tables**: `admin_users`, `admin_sessions`, `hardware_products`, `hardware_product_images`, `enquiries`, `hardware_enquiries`, `event_enquiries`, `enquiry_notes`, `enquiry_activity_logs`, `booth_units`, `event_date_blocks`, `event_date_holds`, `event_bookings`, `notification_logs`, `business_settings`.
- Business timezone is `Asia/Kolkata`. Use PostgreSQL `DATE` for all-day event dates and `TIMESTAMPTZ` for timestamps/hold expiries.
- Prevent overlapping confirmed bookings and active holds at both service and database levels (`uq_active_hold_per_date`, `uq_confirmed_booking_per_date`).

## 5. Security & Privacy
- Admin auth uses Argon2id/bcrypt password hashing, HTTP-only SameSite cookies, CSRF token validation on state-changing admin requests, and session expiry stored in PostgreSQL.
- Public endpoints (`/api/v1/public/*`) must never leak customer PII, venue names, booking details, or internal block reasons.
- Public enquiry forms include server-side validation, rate limiting, and honeypot anti-spam protection.

## 6. Testing & Verification
- Backend: `pytest` covering enquiry validation, spam protection, auth/RBAC, status transitions, public availability privacy, blocks, holds, expiry, conflict prevention, and notification failure resilience.
- Frontend: `tsc --noEmit`, `npm run build`, and Vitest + Testing Library for form validation, API error handling, and admin route protection.
