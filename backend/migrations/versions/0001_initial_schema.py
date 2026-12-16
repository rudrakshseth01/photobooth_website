"""initial_schema

Revision ID: 0001_initial
Revises:
Create Date: 2026-12-14 01:05:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "admin_users",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("full_name", sa.String(length=150), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=50), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("last_login_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_admin_users_email"), "admin_users", ["email"], unique=True)

    op.create_table(
        "admin_sessions",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("admin_user_id", sa.Uuid(), nullable=False),
        sa.Column("token_hash", sa.String(length=128), nullable=False),
        sa.Column("csrf_token", sa.String(length=128), nullable=False),
        sa.Column("ip_address", sa.String(length=64), nullable=True),
        sa.Column("user_agent", sa.Text(), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["admin_user_id"], ["admin_users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_admin_sessions_admin_user_id"), "admin_sessions", ["admin_user_id"], unique=False)
    op.create_index(op.f("ix_admin_sessions_token_hash"), "admin_sessions", ["token_hash"], unique=True)

    op.create_table(
        "booth_units",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("code", sa.String(length=40), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("code"),
    )

    op.create_table(
        "business_settings",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("key", sa.String(length=120), nullable=False),
        sa.Column("value", sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_business_settings_key"), "business_settings", ["key"], unique=True)

    op.create_table(
        "hardware_products",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(length=180), nullable=False),
        sa.Column("slug", sa.String(length=180), nullable=False),
        sa.Column("tagline", sa.String(length=255), nullable=True),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("specifications", sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql"), nullable=False),
        sa.Column("configurations", sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql"), nullable=False),
        sa.Column("accessories", sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql"), nullable=False),
        sa.Column("camera_options", sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql"), nullable=False),
        sa.Column("printer_options", sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql"), nullable=False),
        sa.Column("display_options", sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql"), nullable=False),
        sa.Column("software_compatibility", sa.Text(), nullable=True),
        sa.Column("warranty_info", sa.Text(), nullable=True),
        sa.Column("customization_info", sa.Text(), nullable=True),
        sa.Column("is_published", sa.Boolean(), nullable=False),
        sa.Column("display_order", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_hardware_products_display_order"), "hardware_products", ["display_order"], unique=False)
    op.create_index(op.f("ix_hardware_products_is_published"), "hardware_products", ["is_published"], unique=False)
    op.create_index(op.f("ix_hardware_products_slug"), "hardware_products", ["slug"], unique=True)

    op.create_table(
        "hardware_product_images",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("product_id", sa.Uuid(), nullable=False),
        sa.Column("image_url", sa.String(length=1024), nullable=False),
        sa.Column("alt_text", sa.String(length=255), nullable=False),
        sa.Column("is_primary", sa.Boolean(), nullable=False),
        sa.Column("display_order", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["product_id"], ["hardware_products.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_hardware_product_images_product_id"), "hardware_product_images", ["product_id"], unique=False)

    op.create_table(
        "enquiries",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("reference_number", sa.String(length=40), nullable=False),
        sa.Column("category", sa.String(length=20), nullable=False),
        sa.Column("full_name", sa.String(length=150), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("phone", sa.String(length=40), nullable=False),
        sa.Column("status", sa.String(length=50), nullable=False),
        sa.Column("follow_up_date", sa.Date(), nullable=True),
        sa.Column("availability_flagged", sa.Boolean(), nullable=False),
        sa.Column("source_page", sa.String(length=120), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_enquiries_category"), "enquiries", ["category"], unique=False)
    op.create_index(op.f("ix_enquiries_created_at"), "enquiries", ["created_at"], unique=False)
    op.create_index(op.f("ix_enquiries_email"), "enquiries", ["email"], unique=False)
    op.create_index(op.f("ix_enquiries_follow_up_date"), "enquiries", ["follow_up_date"], unique=False)
    op.create_index(op.f("ix_enquiries_reference_number"), "enquiries", ["reference_number"], unique=True)
    op.create_index(op.f("ix_enquiries_status"), "enquiries", ["status"], unique=False)

    op.create_table(
        "hardware_enquiries",
        sa.Column("enquiry_id", sa.Uuid(), nullable=False),
        sa.Column("product_id", sa.Uuid(), nullable=True),
        sa.Column("product_name_snapshot", sa.String(length=180), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("delivery_city", sa.String(length=120), nullable=False),
        sa.Column("delivery_state", sa.String(length=120), nullable=False),
        sa.Column("business_name", sa.String(length=180), nullable=True),
        sa.Column("preferred_configuration", sa.String(length=180), nullable=True),
        sa.Column("camera_requirements", sa.String(length=255), nullable=True),
        sa.Column("printer_requirements", sa.String(length=255), nullable=True),
        sa.Column("display_requirements", sa.String(length=255), nullable=True),
        sa.Column("customization_notes", sa.Text(), nullable=True),
        sa.Column("purchase_timeline", sa.String(length=120), nullable=True),
        sa.Column("additional_notes", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(["enquiry_id"], ["enquiries.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["product_id"], ["hardware_products.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("enquiry_id"),
    )

    op.create_table(
        "event_enquiries",
        sa.Column("enquiry_id", sa.Uuid(), nullable=False),
        sa.Column("event_type", sa.String(length=100), nullable=False),
        sa.Column("event_date", sa.Date(), nullable=False),
        sa.Column("city", sa.String(length=120), nullable=False),
        sa.Column("venue", sa.String(length=255), nullable=False),
        sa.Column("guest_count", sa.Integer(), nullable=False),
        sa.Column("event_time", sa.String(length=60), nullable=True),
        sa.Column("duration_hours", sa.Integer(), nullable=True),
        sa.Column("booth_preference", sa.String(length=120), nullable=True),
        sa.Column("print_requirements", sa.String(length=180), nullable=True),
        sa.Column("digital_sharing", sa.String(length=180), nullable=True),
        sa.Column("additional_notes", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(["enquiry_id"], ["enquiries.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("enquiry_id"),
    )
    op.create_index(op.f("ix_event_enquiries_event_date"), "event_enquiries", ["event_date"], unique=False)

    op.create_table(
        "enquiry_notes",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("enquiry_id", sa.Uuid(), nullable=False),
        sa.Column("author_id", sa.Uuid(), nullable=True),
        sa.Column("author_name", sa.String(length=150), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["author_id"], ["admin_users.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["enquiry_id"], ["enquiries.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_enquiry_notes_enquiry_id"), "enquiry_notes", ["enquiry_id"], unique=False)

    op.create_table(
        "enquiry_activity_logs",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("enquiry_id", sa.Uuid(), nullable=False),
        sa.Column("actor_id", sa.Uuid(), nullable=True),
        sa.Column("actor_name", sa.String(length=150), nullable=False),
        sa.Column("action", sa.String(length=100), nullable=False),
        sa.Column("details", sa.JSON().with_variant(postgresql.JSONB(astext_type=sa.Text()), "postgresql"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["actor_id"], ["admin_users.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["enquiry_id"], ["enquiries.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_enquiry_activity_logs_enquiry_id"), "enquiry_activity_logs", ["enquiry_id"], unique=False)

    op.create_table(
        "event_date_blocks",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("booth_unit_id", sa.Uuid(), nullable=True),
        sa.Column("start_date", sa.Date(), nullable=False),
        sa.Column("end_date", sa.Date(), nullable=False),
        sa.Column("block_type", sa.String(length=40), nullable=False),
        sa.Column("internal_reason", sa.Text(), nullable=False),
        sa.Column("created_by_id", sa.Uuid(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint("end_date >= start_date", name="ck_event_date_blocks_range"),
        sa.ForeignKeyConstraint(["booth_unit_id"], ["booth_units.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["created_by_id"], ["admin_users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_event_date_blocks_end_date"), "event_date_blocks", ["end_date"], unique=False)
    op.create_index(op.f("ix_event_date_blocks_start_date"), "event_date_blocks", ["start_date"], unique=False)

    op.create_table(
        "event_date_holds",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("booth_unit_id", sa.Uuid(), nullable=True),
        sa.Column("enquiry_id", sa.Uuid(), nullable=True),
        sa.Column("event_date", sa.Date(), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("internal_notes", sa.Text(), nullable=True),
        sa.Column("created_by_id", sa.Uuid(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["booth_unit_id"], ["booth_units.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["created_by_id"], ["admin_users.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["enquiry_id"], ["enquiries.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_event_date_holds_enquiry_id"), "event_date_holds", ["enquiry_id"], unique=False)
    op.create_index(op.f("ix_event_date_holds_event_date"), "event_date_holds", ["event_date"], unique=False)
    op.create_index(op.f("ix_event_date_holds_status"), "event_date_holds", ["status"], unique=False)
    op.create_index(
        "uq_active_hold_per_date",
        "event_date_holds",
        ["event_date"],
        unique=True,
        postgresql_where=sa.text("status = 'active'"),
    )

    op.create_table(
        "event_bookings",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("booth_unit_id", sa.Uuid(), nullable=True),
        sa.Column("enquiry_id", sa.Uuid(), nullable=True),
        sa.Column("hold_id", sa.Uuid(), nullable=True),
        sa.Column("event_date", sa.Date(), nullable=False),
        sa.Column("customer_name", sa.String(length=150), nullable=False),
        sa.Column("customer_email", sa.String(length=255), nullable=False),
        sa.Column("customer_phone", sa.String(length=40), nullable=False),
        sa.Column("event_type", sa.String(length=100), nullable=False),
        sa.Column("city", sa.String(length=120), nullable=False),
        sa.Column("venue", sa.String(length=255), nullable=False),
        sa.Column("advance_verified", sa.Boolean(), nullable=False),
        sa.Column("written_confirmation_issued", sa.Boolean(), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("internal_notes", sa.Text(), nullable=True),
        sa.Column("confirmed_by_id", sa.Uuid(), nullable=True),
        sa.Column("confirmed_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["booth_unit_id"], ["booth_units.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["confirmed_by_id"], ["admin_users.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["enquiry_id"], ["enquiries.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["hold_id"], ["event_date_holds.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_event_bookings_enquiry_id"), "event_bookings", ["enquiry_id"], unique=False)
    op.create_index(op.f("ix_event_bookings_event_date"), "event_bookings", ["event_date"], unique=False)
    op.create_index(op.f("ix_event_bookings_status"), "event_bookings", ["status"], unique=False)
    op.create_index(
        "uq_confirmed_booking_per_date",
        "event_bookings",
        ["event_date"],
        unique=True,
        postgresql_where=sa.text("status = 'confirmed'"),
    )

    op.create_table(
        "notification_logs",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("enquiry_id", sa.Uuid(), nullable=True),
        sa.Column("channel", sa.String(length=30), nullable=False),
        sa.Column("recipient", sa.String(length=255), nullable=False),
        sa.Column("subject", sa.String(length=255), nullable=False),
        sa.Column("status", sa.String(length=30), nullable=False),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["enquiry_id"], ["enquiries.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_notification_logs_enquiry_id"), "notification_logs", ["enquiry_id"], unique=False)


def downgrade() -> None:
    op.drop_table("notification_logs")
    op.drop_table("event_bookings")
    op.drop_table("event_date_holds")
    op.drop_table("event_date_blocks")
    op.drop_table("enquiry_activity_logs")
    op.drop_table("enquiry_notes")
    op.drop_table("event_enquiries")
    op.drop_table("hardware_enquiries")
    op.drop_table("enquiries")
    op.drop_table("hardware_product_images")
    op.drop_table("hardware_products")
    op.drop_table("business_settings")
    op.drop_table("booth_units")
    op.drop_table("admin_sessions")
    op.drop_table("admin_users")
