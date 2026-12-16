import uuid
from datetime import date, datetime
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

JSONType = JSON().with_variant(JSONB(), "postgresql")

HARDWARE_STATUSES = (
    "New",
    "Contacted",
    "Configuration Discussion",
    "Quote Sent",
    "Payment Pending",
    "Payment Verified",
    "Assembly",
    "Quality Check",
    "Dispatched",
    "Delivered",
    "Cancelled",
    "Lost",
)

EVENT_STATUSES = (
    "New",
    "Availability Review",
    "Contacted",
    "Quote Sent",
    "Temporary Hold",
    "Advance Pending",
    "Confirmed",
    "Completed",
    "Cancelled",
    "Lost",
)


class Enquiry(Base):
    __tablename__ = "enquiries"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    reference_number: Mapped[str] = mapped_column(
        String(40), unique=True, index=True, nullable=False
    )
    category: Mapped[str] = mapped_column(String(20), index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    phone: Mapped[str] = mapped_column(String(40), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="New", index=True, nullable=False)
    follow_up_date: Mapped[date | None] = mapped_column(Date, index=True, nullable=True)
    availability_flagged: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    source_page: Mapped[str | None] = mapped_column(String(120), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), index=True, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    hardware_detail: Mapped["HardwareEnquiry | None"] = relationship(
        back_populates="enquiry", cascade="all, delete-orphan", uselist=False
    )
    event_detail: Mapped["EventEnquiry | None"] = relationship(
        back_populates="enquiry", cascade="all, delete-orphan", uselist=False
    )
    notes: Mapped[list["EnquiryNote"]] = relationship(
        back_populates="enquiry",
        cascade="all, delete-orphan",
        order_by="EnquiryNote.created_at.desc()",
    )
    activity_logs: Mapped[list["EnquiryActivityLog"]] = relationship(
        back_populates="enquiry",
        cascade="all, delete-orphan",
        order_by="EnquiryActivityLog.created_at.desc()",
    )


class HardwareEnquiry(Base):
    __tablename__ = "hardware_enquiries"

    enquiry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("enquiries.id", ondelete="CASCADE"), primary_key=True
    )
    product_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("hardware_products.id", ondelete="SET NULL"), nullable=True
    )
    product_name_snapshot: Mapped[str] = mapped_column(String(180), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    delivery_city: Mapped[str] = mapped_column(String(120), nullable=False)
    delivery_state: Mapped[str] = mapped_column(String(120), nullable=False)
    business_name: Mapped[str | None] = mapped_column(String(180), nullable=True)
    preferred_configuration: Mapped[str | None] = mapped_column(String(180), nullable=True)
    camera_requirements: Mapped[str | None] = mapped_column(String(255), nullable=True)
    printer_requirements: Mapped[str | None] = mapped_column(String(255), nullable=True)
    display_requirements: Mapped[str | None] = mapped_column(String(255), nullable=True)
    customization_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    purchase_timeline: Mapped[str | None] = mapped_column(String(120), nullable=True)
    additional_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    enquiry: Mapped[Enquiry] = relationship(back_populates="hardware_detail")


class EventEnquiry(Base):
    __tablename__ = "event_enquiries"

    enquiry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("enquiries.id", ondelete="CASCADE"), primary_key=True
    )
    event_type: Mapped[str] = mapped_column(String(100), nullable=False)
    event_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    city: Mapped[str] = mapped_column(String(120), nullable=False)
    venue: Mapped[str] = mapped_column(String(255), nullable=False)
    guest_count: Mapped[int] = mapped_column(Integer, nullable=False)
    event_time: Mapped[str | None] = mapped_column(String(60), nullable=True)
    duration_hours: Mapped[int | None] = mapped_column(Integer, nullable=True)
    booth_preference: Mapped[str | None] = mapped_column(String(120), nullable=True)
    print_requirements: Mapped[str | None] = mapped_column(String(180), nullable=True)
    digital_sharing: Mapped[str | None] = mapped_column(String(180), nullable=True)
    additional_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    enquiry: Mapped[Enquiry] = relationship(back_populates="event_detail")


class EnquiryNote(Base):
    __tablename__ = "enquiry_notes"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    enquiry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("enquiries.id", ondelete="CASCADE"), index=True, nullable=False
    )
    author_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True
    )
    author_name: Mapped[str] = mapped_column(String(150), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    enquiry: Mapped[Enquiry] = relationship(back_populates="notes")


class EnquiryActivityLog(Base):
    __tablename__ = "enquiry_activity_logs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    enquiry_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("enquiries.id", ondelete="CASCADE"), index=True, nullable=False
    )
    actor_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True
    )
    actor_name: Mapped[str] = mapped_column(String(150), nullable=False)
    action: Mapped[str] = mapped_column(String(100), nullable=False)
    details: Mapped[dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    enquiry: Mapped[Enquiry] = relationship(back_populates="activity_logs")
