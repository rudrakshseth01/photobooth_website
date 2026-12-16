# Security Architecture & Audit Controls

## 1. Authentication & Sessions
- **Password Hashing**: Argon2id via `pwdlib` (`PasswordHash.recommended()` in `backend/app/core/security.py`).
- **Session Storage**: Random 32-byte tokens (`secrets.token_urlsafe`); only the SHA-256 `token_hash` is persisted in `admin_sessions` with `expires_at` and `revoked_at`.
- **Cookies**: `pb_admin_session` is `httponly=True`, `samesite="lax"`, `secure=settings.COOKIE_SECURE`.
- **CSRF Protection**: `pb_csrf_token` cookie is paired with `X-CSRF-Token` header verification in `get_current_admin_session` for all `POST`, `PUT`, `PATCH`, and `DELETE` admin requests.
- **No Public Admin Registration**: Admin accounts can only be created via database/seed script (`backend/scripts/seed.py`).

## 2. Public Endpoint Protections
- **Validation**: Strict Pydantic v2 schemas (`EmailStr`, length/integer bounds) on all inputs.
- **Anti-Spam**: Hidden `website` honeypot field (`_check_honeypot`) + in-memory `SlidingWindowRateLimiter` (`10` requests / `300s` per client IP) on enquiry and login endpoints.
- **Privacy**: `GET /api/v1/public/events/availability` returns only `date` and `"available" | "unavailable"`. Customer PII, venues, and `internal_reason` are never returned.
- **CORS**: Restricted to `settings.CORS_ORIGINS` with explicit methods and headers (`Content-Type`, `X-CSRF-Token`).

## 3. Security Hardening Status & Serverless Notes
1. **FIXED — Production `SECRET_KEY` & Seed Password**: `Settings.validate_production_security` rejects the dev `SECRET_KEY` when `APP_ENV=production`; `seed.py` requires `ADMIN_BOOTSTRAP_PASSWORD` (12+ chars) with no hardcoded fallback.
2. **FIXED — CSV Formula Injection**: `export_enquiries_csv` neutralizes `=`, `+`, `-`, `@`, `\t`, `\r` prefixes via `_sanitize_csv_cell`.
3. **Same-Origin Cookies (`SameSite=Lax`)**: Single-project Vercel Services keeps `web` and `api` on the same origin; `COOKIE_SAMESITE` is configurable and `COOKIE_SECURE=true` is required in production HTTPS.
4. **Serverless Rate Limiting Limitation**: `SlidingWindowRateLimiter` is in-memory per serverless instance and does not enforce global cross-instance limits on Vercel. Configure **Vercel Firewall / WAF rate-limiting rules** on `/api/v1/public/enquiries/*` and `/api/v1/admin/auth/login` for global protection.
5. **Security Headers / Trusted Host**: `TrustedHostMiddleware` and response security headers (`X-Content-Type-Options`, `X-Frame-Options`) can be added in `app/main.py` or via `vercel.toml` headers.
