# AGENTS.md — Persistent Project & CLI Instructions

> **MANDATORY FIRST STEP FOR EVERY CLI TASK OR DEVELOPMENT RUN:**
> At the beginning of every new CLI task or development run, read this root `AGENTS.md`, `PROJECT_STATUS.md`, `ARCHITECTURE.md`, and relevant documentation (`DECISIONS.md`, `RUNBOOK.md`, `docs/API.md`, `docs/DATABASE.md`, `docs/SECURITY.md`, `docs/TESTING.md`, `docs/design-system/SHARED_BRAND_DESIGN_SYSTEM.md`) **before planning or changing anything**.
>
> Do not rely on conversation history as the source of project truth. The actual repository source code and these documentation files are authoritative. If documentation conflicts with implementation, investigate and report the discrepancy instead of blindly following outdated documentation.

---

## 1. Project Purpose & Business Context

This repository is the **parent-brand website and commercial operations platform** for a photo booth business initially targeting customers in **India** (`Asia/Kolkata` timezone).

The business operates three divisions under one cohesive brand:
1. **Photo Booth Hardware** — Fully implemented commercial product catalogue, specifications, quote enquiry workflow, and internal admin product management.
2. **Photo Booth Software (SaaS)** — **Marketing-only** division linking to an independently hosted, pre-existing SaaS application via configurable external URLs (`VITE_SAAS_*`).
3. **Event Services** — Fully implemented event rental showcase, live IST public availability calendar (`available` / `unavailable` only), event enquiry workflow, date blocks, temporary holds with expiry, and advance-verified booking confirmation.

**Critical Separation Rule:** Do **not** rebuild the existing Photo Booth SaaS application here. Never implement SaaS tenant registration, SaaS authentication, studio dashboards, subscription billing, kiosk routes, or guest photo-sharing workflows in this repository.

---

## 2. High-Level Architecture & Documentation Map

- **Architecture Overview:** [ARCHITECTURE.md](ARCHITECTURE.md)
- **Current Implementation Status:** [PROJECT_STATUS.md](PROJECT_STATUS.md)
- **Architectural Decisions:** [DECISIONS.md](DECISIONS.md)
- **Operational Runbook:** [RUNBOOK.md](RUNBOOK.md)
- **Change History:** [CHANGELOG.md](CHANGELOG.md)
- **API Contracts:** [docs/API.md](docs/API.md)
- **Database Schema & Migrations:** [docs/DATABASE.md](docs/DATABASE.md)
- **Security Model:** [docs/SECURITY.md](docs/SECURITY.md)
- **Testing & Verification:** [docs/TESTING.md](docs/TESTING.md)
- **Design System:** [docs/design-system/SHARED_BRAND_DESIGN_SYSTEM.md](docs/design-system/SHARED_BRAND_DESIGN_SYSTEM.md) and [EXISTING_SAAS_DESIGN_SYSTEM_AUDIT.md](EXISTING_SAAS_DESIGN_SYSTEM_AUDIT.md)
- **Deployment Guide:** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- **Engineering Standards Rule:** [.agents/rules/project-engineering-standards.md](.agents/rules/project-engineering-standards.md)

---

## 3. Technology Stack

- **Frontend (`frontend/`)**: React 19, TypeScript (strict), Vite 6, Tailwind CSS v4 (`@tailwindcss/vite` CSS-first `@theme inline`), Radix UI, React Router v7, TanStack Query v5, React Hook Form + Zod, `lucide-react`, Vitest + Testing Library.
- **Backend (`backend/`)**: Python 3.12, FastAPI, Pydantic v2, Pydantic Settings, SQLAlchemy 2.x (async), Alembic, PostgreSQL (`asyncpg` / `psycopg`), `pwdlib[argon2]`, `aiosmtplib`, pytest, Ruff, mypy. Isolated in `backend/.venv/`.
- **Database**: PostgreSQL (local PostgreSQL or Supabase Postgres via `DATABASE_URL`).

---

## 4. Directory Structure

```text
├── frontend/
│   ├── public/                 # favicon.svg, robots.txt, sitemap.xml
│   └── src/
│       ├── app/App.tsx         # Route definitions & QueryClientProvider
│       ├── components/
│       │   ├── forms/          # HardwareEnquiryForm, EventEnquiryForm
│       │   ├── layout/         # PublicLayout, AdminLayout
│       │   └── ui/             # Button, Input, Textarea, StatusPill, StateViews, FaqAccordion
│       ├── features/
│       │   ├── admin/          # AdminGuard
│       │   └── events/         # PublicAvailabilityCalendar
│       ├── hooks/              # useDocumentMeta
│       ├── lib/                # config.ts, utils.ts
│       ├── pages/              # Public & admin pages
│       ├── services/           # apiClient.ts, publicApi.ts, adminApi.ts
│       ├── styles/index.css    # Tailwind v4 @theme tokens
│       ├── test/               # Vitest setup & tests
│       └── types/api.ts        # Typed API contracts
├── backend/
│   ├── app/
│   │   ├── api/v1/             # router.py & domain endpoint modules
│   │   ├── core/               # config, database, security, logging, exceptions
│   │   ├── dependencies/       # Admin session + CSRF dependency
│   │   ├── integrations/       # Provider-independent NotificationService
│   │   ├── models/             # SQLAlchemy 2.x ORM models
│   │   ├── repositories/       # Data access queries
│   │   ├── schemas/            # Pydantic v2 request/response schemas
│   │   ├── services/           # Business rules & transactions
│   │   └── utils/time.py       # IST (Asia/Kolkata) & UTC helpers
│   ├── migrations/             # Alembic env & versions (0001_initial, 0002_supabase_rls)
│   ├── scripts/seed.py         # Idempotent seed script
│   ├── tests/                  # pytest async integration tests
│   ├── pyproject.toml
│   ├── alembic.ini
│   └── Dockerfile
├── docs/                       # API, DATABASE, SECURITY, TESTING, DEPLOYMENT, design-system
└── .agents/                    # Project-scoped skills & rules
```

---

## 5. Standard Commands

### Backend (`backend/` inside `.venv`)
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
.\.venv\Scripts\pytest.exe -v
.\.venv\Scripts\ruff.exe check app tests
.\.venv\Scripts\mypy.exe app
.\.venv\Scripts\alembic.exe upgrade head
```

### Frontend (`frontend/`)
```powershell
cd frontend
npm run dev
npm run lint     # tsc --noEmit
npm run test     # vitest run
npm run build    # tsc --noEmit && vite build
```

---

## 6. Core Conventions & Rules

- **API Design**: All endpoints live under `/api/v1/`. Never expose SQLAlchemy ORM models directly; always validate/serialize with Pydantic schemas.
- **Database & Migrations**: Use UUID primary keys, explicit foreign keys, check constraints, and Alembic migrations. All-day event dates use PostgreSQL `DATE` in `Asia/Kolkata`; timestamps and hold expiries use `TIMESTAMPTZ`. Never use browser-side database access (`@supabase/supabase-js` is forbidden).
- **Security**: Admin auth uses Argon2id (`pwdlib`), HTTP-only session cookies, CSRF tokens on state-changing admin routes, session expiry in PostgreSQL, rate limiting, and honeypot fields on public forms. Never print `.env` contents or commit secrets.
- **Frontend Design System**: Follow **Luxury Noir + Ink-on-Bone Editorial** (`#110C07` dark stage, `#F4F1EA`/`#FCFAF6` warm-bone, `#D6A957` champagne gold, `#7A5B14` bronze). Use `Instrument Serif` (weight `400` only, never `font-bold`), `Outfit`, and `JetBrains Mono`. Keep `1px` hairline card borders with zero card-inside-card nesting.
- **No Fabricated Claims**: Never invent customer testimonials, awards, pricing, or technical specifications.
- **Deployment Restrictions**: Never deploy to production or run destructive commands against production databases without explicit user authorization.
- **Out of Scope**: SaaS backend/auth/tenants/billing/kiosk/guest-sharing, online payment gateways, automated invoicing/GST, warehouse ERP/BOM, shipping APIs, warranty/RMA portals, unofficial WhatsApp automation.

---

## 7. Mandatory Documentation Maintenance Rules for Every Future Run

### Before Starting Work
1. Read `AGENTS.md`.
2. Read `PROJECT_STATUS.md`.
3. Read `ARCHITECTURE.md`.
4. Read relevant sections of `DECISIONS.md`.
5. Read relevant `docs/API.md`, `docs/DATABASE.md`, `docs/SECURITY.md`, `docs/TESTING.md`, or `docs/design-system/SHARED_BRAND_DESIGN_SYSTEM.md` depending on the task.
6. Inspect the actual source code before making assumptions.
7. Identify documentation that may become outdated if the proposed change is implemented.

### After Completing Work
1. Update `PROJECT_STATUS.md` if implementation status changed.
2. Update `ARCHITECTURE.md` if system architecture, data flow, components, or integrations changed.
3. Update `DECISIONS.md` when a meaningful architectural or business decision is made.
4. Update `docs/API.md` whenever API contracts change.
5. Update `docs/DATABASE.md` whenever models, schema, indexes, constraints, or migrations change.
6. Update `docs/SECURITY.md` whenever security behaviour changes.
7. Update `docs/TESTING.md` when test strategy or verification commands change.
8. Update `RUNBOOK.md` whenever setup, commands, environment variables, or operational procedures change.
9. Append a meaningful entry to `CHANGELOG.md` for every completed development run that changes the project.
10. Ensure all documentation agrees with the actual final implementation.

### Documentation Integrity Rules
- Never claim tests passed unless they were actually executed after the final edit.
- Never mark unimplemented features as complete.
- Never silently remove historical decisions.
- Never overwrite useful existing documentation without checking it.
- Never duplicate information unnecessarily.
- Do not update unrelated documents just to create activity.
- If a task makes no implementation changes, do not fabricate a changelog entry.
- If work is incomplete or interrupted, record what remains incomplete.
