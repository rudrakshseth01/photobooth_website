import re
import uuid
from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.schemas.common import PaginatedMeta
from app.utils.time import ist_today


def _validate_phone(value: str) -> str:
    cleaned = value.strip()
    digits = re.sub(r"\D", "", cleaned)
    if not re.match(r"^\+?[0-9\s\-()]{10,20}$", cleaned) or not (10 <= len(digits) <= 15):
        raise ValueError("Enter a valid 10 to 15 digit phone or WhatsApp number")
    return cleaned


def _validate_non_blank_letters(value: str, field_label: str) -> str:
    cleaned = value.strip()
    if len(cleaned) < 2 or not re.search(r"[A-Za-z]", cleaned):
        raise ValueError(f"{field_label} must contain at least 2 characters with letters")
    return cleaned


class HardwareEnquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=10, max_length=40)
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

    @field_validator("full_name")
    @classmethod
    def check_full_name(cls, v: str) -> str:
        return _validate_non_blank_letters(v, "Full name")

    @field_validator("delivery_city")
    @classmethod
    def check_city(cls, v: str) -> str:
        return _validate_non_blank_letters(v, "Delivery city")

    @field_validator("delivery_state")
    @classmethod
    def check_state(cls, v: str) -> str:
        return _validate_non_blank_letters(v, "Delivery state")

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return _validate_phone(v)


class EventEnquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=10, max_length=40)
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

    @field_validator("full_name")
    @classmethod
    def check_full_name(cls, v: str) -> str:
        return _validate_non_blank_letters(v, "Full name")

    @field_validator("city")
    @classmethod
    def check_city(cls, v: str) -> str:
        return _validate_non_blank_letters(v, "City")

    @field_validator("venue")
    @classmethod
    def check_venue(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Venue is required")
        return cleaned

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return _validate_phone(v)

    @field_validator("event_date")
    @classmethod
    def check_future_date(cls, v: date) -> date:
        if v < ist_today():
            raise ValueError("Event date cannot be in the past")
        return v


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
