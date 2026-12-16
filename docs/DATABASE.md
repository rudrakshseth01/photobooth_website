# Database Architecture & Schema

Engine: **PostgreSQL** (local PostgreSQL or Supabase Postgres) accessed asynchronously via SQLAlchemy 2.x (`asyncpg`) and managed by **Alembic**.

On **Vercel Serverless** (`VERCEL=1`), `create_engine_from_url` uses `NullPool` so invocations do not hold open connection pools across frozen lambdas, paired with **Supabase Transaction Pooler (port `6543`)** (`statement_cache_size=0` automatically applied). Use **Session Pooler (port `5432`)** for running `alembic upgrade head` locally.

---

## 1. Entity Relationship Overview

- **Admin & Auth**: `admin_users` 1—N `admin_sessions` (`CASCADE` delete, `token_hash` unique).
- **Hardware Catalogue**: `hardware_products` 1—N `hardware_product_images` (`CASCADE` delete, unique `slug`).
- **Commercial Enquiries**:
  - `enquiries` (shared parent with unique `reference_number`, `category` = `hardware` | `event`, `status`, `follow_up_date`, `availability_flagged`).
  - `hardware_enquiries` (1—1 PK/FK → `enquiries.id` `CASCADE`; optional FK → `hardware_products.id` `SET NULL`).
  - `event_enquiries` (1—1 PK/FK → `enquiries.id` `CASCADE`; `event_date` PostgreSQL `DATE`).
  - `enquiry_notes` (N—1 → `enquiries.id` `CASCADE`, author FK → `admin_users.id` `SET NULL`).
  - `enquiry_activity_logs` (N—1 → `enquiries.id` `CASCADE`, `details` JSONB).
- **Event Availability & Bookings**:
  - `booth_units` (prepared for future multi-booth expansion; default `UNIT-01`).
  - `event_date_blocks` (`start_date`, `end_date` `DATE`, `CheckConstraint("end_date >= start_date")`, `block_type`, `internal_reason`).
  - `event_date_holds` (`event_date` `DATE`, `status`, `expires_at` `TIMESTAMPTZ`, optional `enquiry_id` FK).
  - `event_bookings` (`event_date` `DATE`, `advance_verified`, `written_confirmation_issued`, `status`, `confirmed_at` `TIMESTAMPTZ`).
- **Operations**:
  - `notification_logs` (optional `enquiry_id` FK `SET NULL`, `channel`, `status`, `error_message`).
  - `business_settings` (`key` unique, `value` JSONB).

---

## 2. Database-Level Safeguards

1. **Partial Unique Index `uq_active_hold_per_date`**: `ON event_date_holds (event_date) WHERE status = 'active'` — guarantees two concurrent requests cannot create overlapping active holds for the same date.
2. **Partial Unique Index `uq_confirmed_booking_per_date`**: `ON event_bookings (event_date) WHERE status = 'confirmed'` — guarantees two concurrent requests cannot confirm overlapping bookings for the same date.
3. **Range Check Constraint `ck_event_date_blocks_range`**: `end_date >= start_date`.
4. **Supabase RLS (`0002_supabase_rls`)**: Enables `ROW LEVEL SECURITY` on all 15 `public` tables with no `anon` policies, blocking PostgREST exposure while allowing FastAPI (`postgres` role) full access.

---

## 3. Migrations

- `0001_initial_schema.py` (`0001_initial`): Creates all 15 tables, indexes, and constraints.
- `0002_enable_rls_for_supabase.py` (`0002_supabase_rls`): Enables RLS on all 15 tables.
- `backend/migrations/supabase_initial_setup.sql`: Offline SQL export of `alembic upgrade head --sql`.
