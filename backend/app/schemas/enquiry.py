import uuid
from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.schemas.common import PaginatedMeta


class HardwareEnquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=40)
    product_id: uuid.UUID | None = None
    product_name: str = Field(min_length=2, max_length=180)
    quantity: int = Field(ge=1, le=500, default=1)
    delivery_city: str = Field(min_length=2, max_length=120)
    delivery_state: str = Field(min_length=2, max_length=120)
    business_name: str | None = Field(default=None, max_length=180)
    preferred_configuration: str | None = Field(default=None, max_length=180)
    camera_requirements: str | None = Field(default=None, max_length=255)
    printer_requirements: str | None = Field(default=None, max_length=255)
    display_requirements: str | None = Field(default=None, max_length=255)
    customization_notes: str | None = Field(default=None, max_length=2000)
    purchase_timeline: str | None = Field(default=None, max_length=120)
    additional_notes: str | None = Field(default=None, max_length=2000)
    source_page: str | None = Field(default=None, max_length=120)
    website: str | None = Field(default=None, max_length=200)  # Honeypot


class EventEnquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=40)
    event_type: str = Field(min_length=2, max_length=100)
    event_date: date
    city: str = Field(min_length=2, max_length=120)
    venue: str = Field(min_length=2, max_length=255)
    guest_count: int = Field(ge=1, le=50000)
    event_time: str | None = Field(default=None, max_length=60)
    duration_hours: int | None = Field(default=None, ge=1, le=72)
    booth_preference: str | None = Field(default=None, max_length=120)
    print_requirements: str | None = Field(default=None, max_length=180)
    digital_sharing: str | None = Field(default=None, max_length=180)
    additional_notes: str | None = Field(default=None, max_length=2000)
    source_page: str | None = Field(default=None, max_length=120)
    website: str | None = Field(default=None, max_length=200)  # Honeypot


class EnquirySubmissionReceipt(BaseModel):
    id: uuid.UUID
    reference_number: str
    category: Literal["hardware", "event"]
    status: str
    submitted_at: datetime
    message: str


class HardwareEnquiryDetailOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    product_id: uuid.UUID | None
    product_name_snapshot: str
    quantity: int
    delivery_city: str
    delivery_state: str
    business_name: str | None
    preferred_configuration: str | None
    camera_requirements: str | None
    printer_requirements: str | None
    display_requirements: str | None
    customization_notes: str | None
    purchase_timeline: str | None
    additional_notes: str | None


class EventEnquiryDetailOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    event_type: str
    event_date: date
    city: str
    venue: str
    guest_count: int
    event_time: str | None
    duration_hours: int | None
    booth_preference: str | None
    print_requirements: str | None
    digital_sharing: str | None
    additional_notes: str | None


class EnquiryNoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    author_name: str
    content: str
    created_at: datetime


class EnquiryActivityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    actor_name: str
    action: str
    details: dict[str, Any]
    created_at: datetime


class EnquirySummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    reference_number: str
    category: str
    full_name: str
    email: str
    phone: str
    status: str
    follow_up_date: date | None
    availability_flagged: bool
    created_at: datetime
    updated_at: datetime
    hardware_detail: HardwareEnquiryDetailOut | None = None
    event_detail: EventEnquiryDetailOut | None = None


class EnquiryDetailOut(EnquirySummaryOut):
    source_page: str | None
    notes: list[EnquiryNoteOut] = []
    activity_logs: list[EnquiryActivityOut] = []


class PaginatedEnquiriesOut(BaseModel):
    items: list[EnquirySummaryOut]
    meta: PaginatedMeta


class EnquiryUpdateInput(BaseModel):
    status: str | None = Field(default=None, max_length=50)
    follow_up_date: date | None = None


class EnquiryNoteCreate(BaseModel):
    content: str = Field(min_length=1, max_length=2000)


class DashboardStatsOut(BaseModel):
    total_enquiries: int
    new_enquiries: int
    pending_follow_ups: int
    hardware_leads: int
    event_enquiries: int
    confirmed_bookings: int
    upcoming_events: int
    flagged_event_enquiries: int
