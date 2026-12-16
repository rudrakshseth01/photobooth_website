# Frame The Fit — Parent Brand Website (React + FastAPI)

A production-oriented parent-brand website and commercial operations platform for a photo booth business in India operating across three divisions:

1. **Photo Booth Hardware** (Full database-backed catalogue, specs, quote enquiries, and admin product management)
2. **Photo Booth Software (SaaS)** (Marketing-only section linking to the independently hosted SaaS app via `VITE_SAAS_*` environment variables)
3. **Event Services** (Event landing page, live IST public availability calendar, event enquiries, date blocks, temporary holds, and advance-verified bookings)

---

## Repository Structure

```text
├── frontend/              # React 19 + TypeScript + Vite + Tailwind CSS v4
├── backend/               # FastAPI + SQLAlchemy 2.x + Alembic + PostgreSQL
│   ├── app/               # Modular domain-layered FastAPI application
│   ├── migrations/        # Alembic database migrations
│   ├── scripts/seed.py    # Idempotent initial admin & hardware seed
│   └── tests/             # pytest integration test suite
├── docs/
│   ├── design-system/     # Shared brand design system & SaaS audit reference
│   └── DEPLOYMENT.md      # Independent frontend/backend deployment guide
├── .agents/
│   ├── skills/            # Project-scoped agent skills
│   └── rules/             # Project engineering standards
└── skills-lock.json       # Installed skill lockfile
```

---

## Backend Setup (Python Virtual Environment)

> Always use the isolated `backend/.venv/` environment. Never install dependencies globally.

### 1. Create & Activate Virtual Environment

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

(CMD: `.venv\Scripts\activate.bat` | Linux/macOS: `source .venv/bin/activate`)

### 2. Install Dependencies

```powershell
pip install -e ".[dev]"
```

### 3. Configure Environment & PostgreSQL

Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL connection string (`DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/photobooth_brand`).

Create the PostgreSQL database, then run Alembic migrations and seed data:

```powershell
alembic upgrade head
python scripts/seed.py
```

### 4. Run Backend Server, Tests, Linter & Type Checker

```powershell
# Start FastAPI dev server
uvicorn app.main:app --reload --port 8000

# Run pytest
pytest -v

# Run Ruff linter
ruff check app tests

# Run mypy type checker
mypy app
```

OpenAPI docs are available at `http://localhost:8000/api/docs`.

---

## Frontend Setup

```powershell
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Frontend Verification Commands

```powershell
npm run lint    # TypeScript strict check (tsc --noEmit)
npm run test    # Vitest + Testing Library
npm run build   # Production build
```
