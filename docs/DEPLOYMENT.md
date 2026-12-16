# Deployment Guide — Single-Project Vercel Services (React + FastAPI)

The entire **Frame The Fit** application (React + Vite frontend and Python FastAPI backend) is configured to deploy as **one Vercel project** under **one domain** using **Vercel Services** ([vercel.toml](../../vercel.toml)), backed by **Supabase PostgreSQL**.

---

## 1. Vercel Services Architecture (`vercel.toml`)

Root [vercel.toml](../../vercel.toml) defines two coordinated services:
- **`web` service**: `root = "frontend"`, `framework = "vite"` (serves the React SPA).
- **`api` service**: `root = "backend"`, `framework = "fastapi"`, `entrypoint = "app.main:app"` (also declared in `backend/pyproject.toml` under `[tool.vercel]` and `[tool.fastapi]`).
- **Routing (`[[rewrites]]`)**:
  - `/api/(.*)` → `api` service (preserving `/api/v1/*` and `/api/health`).
  - `/(.*)` → `web` service (SPA fallback).

Because both services share the exact same origin, frontend requests use relative `/api/v1/*` paths (`VITE_API_BASE_URL` left empty) and admin HTTP-only `SameSite=Lax` cookies work without cross-origin workarounds.

---

## 2. Supabase PostgreSQL Connection Strategy

On Vercel serverless functions, each invocation is stateless:
- **Driver & Pooler:** Use **Supabase Transaction Pooler (port `6543`)** in `DATABASE_URL` so concurrent Vercel functions do not exhaust PostgreSQL `max_connections`.
- **NullPool & Asyncpg:** `backend/app/core/database.py` automatically enables SQLAlchemy `NullPool` when `VERCEL=1` and sets `statement_cache_size=0` when port `6543` is detected, plus `ssl="require"` for `?sslmode=require` or `?ssl=require`.
- **Migrations (Run from Local/CI, Never in Serverless Startup):**
  Use Supabase **Session Pooler (port `5432`)** when running Alembic migrations locally:
  ```powershell
  cd backend
  .\.venv\Scripts\alembic.exe upgrade head
  ```
  *(Or run `backend/migrations/supabase_initial_setup.sql` in the Supabase SQL Editor and stamp Alembic with `alembic stamp head`.)*

---

## 3. Vercel Environment Variables Checklist

Configure these in **Vercel Project → Settings → Environment Variables** (separate values for **Preview** vs **Production**; never use production secrets in Preview):

### Backend Runtime Variables (`api` service)
| Variable | Environment | Notes |
|---|---|---|
| `APP_ENV` | `production` (Prod) / `preview` (Preview) | Production enforces `SECRET_KEY` validation |
| `DEBUG` | `false` | Never `true` in production |
| `SECRET_KEY` | Secret (32+ random bytes) | Required; default dev key is rejected in `production` |
| `DATABASE_URL` | Secret | Supabase **Transaction Pooler (port `6543`)** URI |
| `COOKIE_SECURE` | `true` | Requires HTTPS (Vercel provides HTTPS) |
| `COOKIE_SAMESITE` | `lax` | Same-origin deployment |
| `CORS_ORIGINS` | `https://framethefit.in` | Comma-separated allowed origins |
| `NOTIFICATIONS_ENABLED` | `true` or `false` | Enable when SMTP is configured |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL` | Secret / Config | Optional email delivery |
| `ADMIN_NOTIFICATION_EMAIL` | Config | Commercial inbox for new enquiry alerts |

### Frontend Build-Time Variables (`web` service — safe for browser)
| Variable | Value |
|---|---|
| `VITE_API_BASE_URL` | *(Leave empty for same-origin `/api/v1`)* |
| `VITE_BRAND_NAME` | `Frame The Fit` |
| `VITE_SITE_URL` | `https://framethefit.in` |
| `VITE_SAAS_APP_URL` | `https://framethefit.vercel.app` |
| `VITE_SAAS_SIGNUP_URL` | `https://framethefit.vercel.app/signup` |
| `VITE_SAAS_LOGIN_URL` | `https://framethefit.vercel.app/login` |
| `VITE_SAAS_DEMO_URL` | `https://framethefit.vercel.app/contact` |

> **Never** expose `DATABASE_URL`, `SECRET_KEY`, `SMTP_PASSWORD`, or `ADMIN_BOOTSTRAP_PASSWORD` with a `VITE_` prefix.

---

## 4. Secure Admin Bootstrap Procedure

`ADMIN_BOOTSTRAP_PASSWORD` is **not** a permanent runtime variable and has no hardcoded fallback. To create the initial admin user safely:
1. Run `backend/scripts/seed.py` once from your local machine against the target Supabase database (using Session Pooler port `5432`) with a temporary `ADMIN_BOOTSTRAP_PASSWORD` (12+ chars) in your shell environment, then clear it.
2. Public admin registration does not exist.

---

## 5. Preview & Production Deployment

1. **Link & Preview Deploy** (after `vercel login`):
   ```powershell
   vercel link
   vercel deploy
   ```
   Verify the Preview URL: `/` loads, `/hardware` & `/events` load, `/api/health` returns `{"status":"ok","service":"photobooth-brand-api"}`, and `/admin/login` authenticates cleanly.
2. **Production Deploy**:
   Promote or deploy to production only after Preview verification passes and live Supabase migrations are applied:
   ```powershell
   vercel deploy --prod
   ```
3. **Domain Configuration**: Attach `framethefit.in` (and `www.framethefit.in`) in Vercel Project Domains and update `CORS_ORIGINS` + `VITE_SITE_URL` to match.

---

## 6. Serverless Limitations & Rollback

- **Rate Limiting:** The built-in `SlidingWindowRateLimiter` is in-memory per serverless function instance and does **not** provide global cross-instance rate limiting on Vercel. Configure **Vercel Firewall / WAF rate-limiting rules** on `/api/v1/public/enquiries/*` and `/api/v1/admin/auth/login` for global protection.
- **Logs & Troubleshooting:** Inspect function logs in **Vercel Dashboard → Logs** or via `vercel logs <deployment-url>`.
- **Rollback:** Use **Vercel Dashboard → Deployments → Instant Rollback** to revert both `web` and `api` together in one atomic step. (Database schema rollbacks must be coordinated separately via `alembic downgrade`.)
