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

## 2. Frontend Tests (`frontend/src/test/`)

Run inside `frontend/`:
```powershell
cd frontend
npm run lint     # tsc --noEmit
npm run test     # vitest run
npm run build    # tsc --noEmit && vite build
```

### Currently Covered (`src/test/app.test.tsx` — 3 tests)
1. `HardwareEnquiryForm` validation errors on empty submit + successful submission displaying `ReceiptCard` reference number.
2. `EventEnquiryForm` displaying `ErrorState` alert when API rejects.
3. `AdminGuard` redirecting unauthenticated users to `/admin/login`.

### Frontend Test Limitations
- All API calls are mocked (`vi.spyOn`); there is no live E2E Playwright/browser test suite against the running FastAPI + PostgreSQL stack yet.

---

## 3. Vercel Preview Runtime Verification
- **Status:** Blocked / Not Yet Executed (`vercel` CLI not installed/authenticated, no `.vercel/` link, no `.git/` repository).
- **Pending Checks Once Deployed to Preview:** `/`, nested SPA routes on refresh, `/hardware`, `/software`, `/events`, `/api/health` (`200`), `/api/v1/*` routing, `/admin/login` session cookies + CSRF, honeypot/validation without creating real customer records, and `/logo.png` static asset loading.
