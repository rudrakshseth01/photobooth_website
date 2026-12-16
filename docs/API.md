# API Reference (`/api/v1/`)

All endpoints are served under `/api/v1/` (except `GET /health`). OpenAPI UI is available at `/api/docs` and `/api/redoc`.

---

## 1. Public Endpoints (`app/api/v1/endpoints/public.py`)

No authentication required. Never expose customer PII, venues, or internal block reasons.

| Method & Path | Purpose | Status Codes |
|---|---|---|
| `GET /health` | Service health check | `200` |
| `GET /api/v1/public/site-config` | Brand name, contact info, timezone (`Asia/Kolkata`) | `200` |
| `GET /api/v1/public/hardware/products` | List published hardware products (`is_published=true`) | `200` |
| `GET /api/v1/public/hardware/products/{slug}` | Get single published hardware product by slug | `200`, `404` |
| `POST /api/v1/public/enquiries/hardware` | Submit hardware quote enquiry (honeypot + rate-limited) | `201`, `400`, `404`, `422`, `429` |
| `POST /api/v1/public/enquiries/events` | Submit event enquiry (honeypot + rate-limited; flags if date unavailable) | `201`, `400`, `422`, `429` |
| `GET /api/v1/public/events/availability?year=&month=` | Monthly availability (`available` \| `unavailable` per day) | `200`, `422` |

---

## 2. Admin Authentication (`app/api/v1/endpoints/admin_auth.py`)

Cookie-based session (`pb_admin_session` HTTP-only) + CSRF token (`pb_csrf_token` cookie + `X-CSRF-Token` header on `POST`/`PUT`/`PATCH`/`DELETE`).

| Method & Path | Purpose | Auth / CSRF |
|---|---|---|
| `POST /api/v1/admin/auth/login` | Verify Argon2id password, create `AdminSession`, set cookies | Rate-limited (10/300s) |
| `POST /api/v1/admin/auth/logout` | Revoke active session (`revoked_at`) & clear cookies | Session + CSRF |
| `GET /api/v1/admin/auth/me` | Return current `AdminUserOut` | Session |

---

## 3. Admin Operations (`app/api/v1/endpoints/admin_operations.py`)

| Method & Path | Purpose | Auth / CSRF |
|---|---|---|
| `GET /api/v1/admin/dashboard` | Live DB counts (enquiries, leads, bookings, flagged) | Session |
| `GET /api/v1/admin/enquiries` | Paginated, filtered (`category`, `status`, `search`, `flagged_only`), sorted list | Session |
| `GET /api/v1/admin/enquiries/export` | Download CSV (`text/csv`) of filtered enquiries (up to 5000 rows) | Session |
| `GET /api/v1/admin/enquiries/{id}` | Full enquiry detail with notes & activity logs | Session |
| `PATCH /api/v1/admin/enquiries/{id}` | Transition status (validated against state machine) or update `follow_up_date` | Session + CSRF |
| `POST /api/v1/admin/enquiries/{id}/notes` | Append internal note & activity log | Session + CSRF |
| `GET /api/v1/admin/settings` | Read `business_settings` key-value map | Session |
| `PUT /api/v1/admin/settings/{key}` | Upsert `business_settings` entry | Session + CSRF |

---

## 4. Admin Events & Availability (`app/api/v1/endpoints/admin_events.py`)

| Method & Path | Purpose | Auth / CSRF |
|---|---|---|
| `GET /api/v1/admin/events/calendar?year=&month=` | Monthly blocks, holds (auto-expiring stale ones), and bookings | Session |
| `POST /api/v1/admin/events/blocks` | Block date or range with `block_type` & `internal_reason`; flags pending enquiries | Session + CSRF |
| `DELETE /api/v1/admin/events/blocks/{id}` | Remove a date block | Session + CSRF |
| `POST /api/v1/admin/events/holds` | Create temporary hold (`expires_at > now`); rejects unavailable dates (`409`) | Session + CSRF |
| `POST /api/v1/admin/events/holds/{id}/release` | Release active hold | Session + CSRF |
| `POST /api/v1/admin/events/holds/{id}/confirm` | Confirm hold to `EventBooking` (requires `advance_verified=true` & `written_confirmation_issued=true`) | Session + CSRF |
| `POST /api/v1/admin/events/bookings` | Direct booking creation (requires both verification flags; rejects unavailable dates) | Session + CSRF |
| `POST /api/v1/admin/events/bookings/{id}/cancel` | Cancel booking & update linked enquiry status | Session + CSRF |

---

## 5. Admin Hardware (`app/api/v1/endpoints/admin_hardware.py`)

| Method & Path | Purpose | Auth / CSRF |
|---|---|---|
| `GET /api/v1/admin/hardware/products` | List all products (published & draft) | Session |
| `POST /api/v1/admin/hardware/products` | Create product + images (unique `slug`) | Session + CSRF |
| `PATCH /api/v1/admin/hardware/products/{id}` | Update product fields / replace images | Session + CSRF |
| `DELETE /api/v1/admin/hardware/products/{id}` | Delete product & cascade images | Session + CSRF |
