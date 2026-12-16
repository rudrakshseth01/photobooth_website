# Operational Runbook

## 1. Prerequisites
- **Python**: 3.12+
- **Node.js**: 22.x+ & npm 11+
- **PostgreSQL**: Local PostgreSQL 16/18+ **or** a Supabase Postgres project

---

## 2. Backend Setup (`backend/.venv`)

Never install Python dependencies globally. Always use `backend/.venv/`.

### Windows PowerShell
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
```

### Linux / macOS
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

### Environment Configuration (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:
- `SECRET_KEY`: Use a strong 32+ byte random secret in staging/production.
- `DATABASE_URL`:
  - Local Postgres: `postgresql+asyncpg://postgres:<PASSWORD>@localhost:5432/photobooth_brand`
  - Supabase Postgres (Session Pooler, port `5432`): `postgresql+asyncpg://postgres.<project-ref>:<PASSWORD>@aws-0-<region>.pooler.supabase.com:5432/postgres?ssl=require`
- `ADMIN_BOOTSTRAP_EMAIL` & `ADMIN_BOOTSTRAP_PASSWORD` (for `scripts/seed.py` — export in shell or set before running).
- `SMTP_*` & `NOTIFICATIONS_ENABLED` (optional email notifications).

---

## 3. Database Migrations & Seeding

### Option A: Alembic CLI (Recommended)
```powershell
cd backend
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\python.exe scripts\seed.py
```

### Option B: Supabase SQL Editor
1. Run `backend/migrations/supabase_initial_setup.sql` in the Supabase SQL Editor.
2. Stamp Alembic so future migrations stay in sync:
   ```powershell
   cd backend
   .\.venv\Scripts\alembic.exe stamp head
   .\.venv\Scripts\python.exe scripts\seed.py
   ```

> **Seed Safety:** `scripts/seed.py` is idempotent (checks for existing admin email, `UNIT-01`, and existing products before inserting). **Important:** Always set `ADMIN_BOOTSTRAP_PASSWORD` in your environment before running `seed.py` so the default fallback password is not used.

---

## 4. Frontend Setup (`frontend/`)

```powershell
cd frontend
Copy-Item .env.example .env   # Linux/macOS: cp .env.example .env
npm install
```

Configure `frontend/.env`:
- `VITE_API_BASE_URL` (leave empty in local dev to use Vite `/api` proxy to `127.0.0.1:8000`)
- `VITE_SAAS_APP_URL`, `VITE_SAAS_SIGNUP_URL`, `VITE_SAAS_LOGIN_URL`, `VITE_SAAS_DEMO_URL`

---

## 5. Running Locally

Start Backend (Terminal 1):
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Start Frontend (Terminal 2):
```powershell
cd frontend
npm run dev
```

- Frontend: `http://localhost:5173/`
- Backend Health: `http://127.0.0.1:8000/health` (and `/api/health`)
- OpenAPI Docs: `http://127.0.0.1:8000/api/docs`

### Vercel Services Parity
Root `vercel.toml` configures both `web` (`frontend/`) and `api` (`backend/`, `app.main:app`) in one Vercel project. Once authenticated with `vercel login`, you can run `vercel dev` or `vercel deploy` for a preview deployment. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for full Vercel environment variables and Supabase Transaction Pooler (`6543`) instructions.

---

## 6. Verification Commands

### Backend
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
.\.venv\Scripts\ruff.exe check app tests
.\.venv\Scripts\mypy.exe app
```

### Frontend
```powershell
cd frontend
npm run lint
npm run test
npm run build
```

---

## 7. Troubleshooting

- **Vite returns 404 on `http://localhost:5173/`**: Run `npm run dev` (do **not** run `npm run dev -- --port 5173`, which passes `5173` as Vite's root directory).
- **`pydantic_settings.exceptions.SettingsError` on `CORS_ORIGINS`**: Ensure `CORS_ORIGINS` uses `NoDecode` in `backend/app/core/config.py` (already fixed) and is comma-separated in `.env`.
- **`asyncpg` SSL error with Supabase**: Use `?ssl=require` or `?sslmode=require`; `normalize_async_db_url` in `backend/app/core/database.py` normalizes both automatically.
