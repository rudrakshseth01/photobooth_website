"""enable_rls_for_supabase

Revision ID: 0002_supabase_rls
Revises: 0001_initial
Create Date: 2026-12-14 02:06:00

"""
from typing import Sequence, Union

from alembic import op

revision: str = "0002_supabase_rls"
down_revision: Union[str, Sequence[str], None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

TABLES = [
    "admin_users",
    "admin_sessions",
    "booth_units",
    "business_settings",
    "hardware_products",
    "hardware_product_images",
    "enquiries",
    "hardware_enquiries",
    "event_enquiries",
    "enquiry_notes",
    "enquiry_activity_logs",
    "event_date_blocks",
    "event_date_holds",
    "event_bookings",
    "notification_logs",
]


def upgrade() -> None:
    # Enable Row Level Security on all public tables so Supabase PostgREST
    # (anon/authenticated keys) cannot access commercial data directly.
    # FastAPI connects as the privileged postgres role via DATABASE_URL.
    for table in TABLES:
        op.execute(f'ALTER TABLE "{table}" ENABLE ROW LEVEL SECURITY;')


def downgrade() -> None:
    for table in reversed(TABLES):
        op.execute(f'ALTER TABLE "{table}" DISABLE ROW LEVEL SECURITY;')
