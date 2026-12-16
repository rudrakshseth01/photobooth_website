import uuid
from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    Uuid,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class BoothUnit(Base):
    """Represents a physical event booth unit for future multi-booth expansion."""

    __tablename__ = "booth_units"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class EventDateBlock(Base):
    __tablename__ = "event_date_blocks"
    __table_args__ = (
        CheckConstraint("end_date >= start_date", name="ck_event_date_blocks_range"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    booth_unit_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("booth_units.id", ondelete="SET NULL"), nullable=True
    )
    start_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    end_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    block_type: Mapped[str] = mapped_column(String(40), default="other", nullable=False)
    internal_reason: Mapped[str] = mapped_column(Text, nullable=False)
    created_by_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class EventDateHold(Base):
    __tablename__ = "event_date_holds"
    __table_args__ = (
        Index(
            "uq_active_hold_per_date",
            "event_date",
            unique=True,
            postgresql_where=text("status = 'active'"),
            sqlite_where=text("status = 'active'"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    booth_unit_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("booth_units.id", ondelete="SET NULL"), nullable=True
    )
    enquiry_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("enquiries.id", ondelete="SET NULL"), index=True, nullable=True
    )
    event_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active", index=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    internal_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_by_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )


class EventBooking(Base):
    __tablename__ = "event_bookings"
    __table_args__ = (
        Index(
            "uq_confirmed_booking_per_date",
            "event_date",
            unique=True,
            postgresql_where=text("status = 'confirmed'"),
            sqlite_where=text("status = 'confirmed'"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    booth_unit_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("booth_units.id", ondelete="SET NULL"), nullable=True
    )
    enquiry_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("enquiries.id", ondelete="SET NULL"), index=True, nullable=True
    )
    hold_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("event_date_holds.id", ondelete="SET NULL"), nullable=True
    )
    event_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    customer_name: Mapped[str] = mapped_column(String(150), nullable=False)
    customer_email: Mapped[str] = mapped_column(String(255), nullable=False)
    customer_phone: Mapped[str] = mapped_column(String(40), nullable=False)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False)
    city: Mapped[str] = mapped_column(String(120), nullable=False)
    venue: Mapped[str] = mapped_column(String(255), nullable=False)
    advance_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    written_confirmation_issued: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    status: Mapped[str] = mapped_column(String(20), default="confirmed", index=True, nullable=False)
    internal_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    confirmed_by_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True
    )
    confirmed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
