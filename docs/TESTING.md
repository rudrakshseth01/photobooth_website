# Testing & Verification Strategy

## 1. Backend Tests (`backend/tests/`)

Run inside `backend/.venv/`:
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
.\.venv\Scripts\ruff.exe check app tests
.\.venv\Scripts\mypy.exe app
```

### Currently Covered (`tests/test_api.py` — 6 tests)
1. `test_hardware_enquiry_submission_and_spam_protection`: 422 validation, honeypot rejection (`spam_detected`), valid `HW-*` receipt.
2. `test_notification_failure_does_not_invalidate_enquiry`: Monkeypatches `NotificationService._send_email` to fail; verifies enquiry persists and `notification_logs` records `failed`.
3. `test_admin_auth_csrf_and_hardware_crud`: 401 unauthorized, login, 403 missing CSRF, create draft product, verify hidden from public, publish, verify public visibility.
4. `test_enquiry_status_transitions_and_notes`: Invalid status transition rejected (`400`), valid transition succeeds, note creation succeeds.
5. `test_availability_blocks_holds_expiry_and_booking_conflicts`: Enquiry does not reserve date; block hides internal reason from public; hold conflict returns `409`; confirmation requires both `advance_verified` & `written_confirmation_issued`; duplicate booking returns `409`; expired hold stops blocking availability.
6. `test_vercel_health_csv_sanitization_block_conflict_and_prod_secret`: `/api/health` endpoint, production `SECRET_KEY` rejection, CSV formula injection neutralization, and `create_block` conflict against confirmed booking.

### Backend Test Limitations
- Tests run against `sqlite+aiosqlite:///:memory:`, **not** live PostgreSQL/Supabase. PostgreSQL-specific behaviors (true concurrent transactions, `JSONB` operators, `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` in `0002_supabase_rls`) are not exercised by `pytest` yet.
- Missing tests: `admin_auth` logout/session revocation, login rate limiting, `GET /admin/enquiries/export` CSV, `cancel_booking`, and `release_hold`.

---

## 2. Frontend Tests (`frontend/src/test/` & `frontend/tests/`)

Run inside `frontend/`:
```powershell
cd frontend
npm run typecheck # tsc -p tsconfig.app.json --noEmit
npm run lint      # tsc -p tsconfig.app.json --noEmit && eslint src
npm run test      # vitest run
npm run test:e2e  # playwright test (headless Chromium + Vite dev server, mocked /api/v1/*)
npm run build     # tsc -p tsconfig.app.json --noEmit && vite build
```

### Currently Covered (`src/test/app.test.tsx` — 3 unit tests)
1. `HardwareEnquiryForm` validation errors on empty submit + successful submission displaying `ReceiptCard` reference number.
2. `EventEnquiryForm` displaying `ErrorState` alert when API rejects.
3. `AdminGuard` redirecting unauthenticated users to `/admin/login`.

### Playwright Browser E2E (`tests/e2e_journeys.spec.ts` — 5 tests)
Mocks `/api/v1/**` via `page.route` (zero real form submissions or database writes) and spins up Vite via `playwright.config.ts`:
1. Homepage load + desktop (`1280x800`) and mobile (`390x844`) zero horizontal overflow + mobile drawer toggle.
2. Hardware catalogue + `/hardware/:slug` detail + mocked hardware quote submission (`HW-E2E-001` receipt).
3. `/software` and `/software/apply` external SaaS CTA links (`framethefitapp.vercel.app`).
4. `/events/availability` IST calendar + mocked event enquiry submission (`EV-E2E-001` receipt).
5. `/contact` software cross-navigation card, legal pages (`/privacy-policy`, `/terms-and-conditions`), and `/admin/dashboard` -> `/admin/login` redirect.

### Frontend Test Limitations
- Both Vitest and Playwright mock `/api/v1/*` responses; live end-to-end integration against PostgreSQL/Supabase is not exercised by the frontend suites.

---

## 3. Vercel Preview Runtime Verification
- **Status:** Blocked / Not Yet Executed (`vercel` CLI not installed/authenticated, no `.vercel/` link, no `.git/` repository).
- **Pending Checks Once Deployed to Preview:** `/`, nested SPA routes on refresh, `/hardware`, `/software`, `/events`, `/api/health` (`200`), `/api/v1/*` routing, `/admin/login` session cookies + CSRF, honeypot/validation without creating real customer records, and `/logo.png` static asset loading.
