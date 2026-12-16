import uuid
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class PublicAvailabilityDayOut(BaseModel):
    date: date
    status: Literal["available", "unavailable"]


class PublicAvailabilityMonthOut(BaseModel):
    year: int
    month: int
    timezone: str = "Asia/Kolkata"
    days: list[PublicAvailabilityDayOut]


class EventDateBlockCreate(BaseModel):
    start_date: date
    end_date: date
    block_type: Literal[
        "confirmed_event", "travel", "setup", "maintenance", "personal", "other"
    ] = "other"
    internal_reason: str = Field(min_length=2, max_length=500)

    @model_validator(mode="after")
    def validate_range(self) -> "EventDateBlockCreate":
        if self.end_date < self.start_date:
            raise ValueError("end_date must be greater than or equal to start_date")
        return self


class EventDateBlockOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    start_date: date
    end_date: date
    block_type: str
    internal_reason: str
    created_at: datetime


class EventDateHoldCreate(BaseModel):
    event_date: date
    enquiry_id: uuid.UUID | None = None
    expires_at: datetime
    internal_notes: str | None = Field(default=None, max_length=1000)


class EventDateHoldOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    enquiry_id: uuid.UUID | None
    event_date: date
    status: str
    expires_at: datetime
    internal_notes: str | None
    created_at: datetime


class ConfirmBookingInput(BaseModel):
    advance_verified: bool
    written_confirmation_issued: bool
    customer_name: str | None = Field(default=None, max_length=150)
    customer_email: str | None = Field(default=None, max_length=255)
    customer_phone: str | None = Field(default=None, max_length=40)
    event_type: str | None = Field(default=None, max_length=100)
    city: str | None = Field(default=None, max_length=120)
    venue: str | None = Field(default=None, max_length=255)
    internal_notes: str | None = Field(default=None, max_length=1000)


class DirectBookingCreate(BaseModel):
    event_date: date
    enquiry_id: uuid.UUID | None = None
    customer_name: str = Field(min_length=2, max_length=150)
    customer_email: str = Field(min_length=3, max_length=255)
    customer_phone: str = Field(min_length=7, max_length=40)
    event_type: str = Field(min_length=2, max_length=100)
    city: str = Field(min_length=2, max_length=120)
    venue: str = Field(min_length=2, max_length=255)
    advance_verified: bool
    written_confirmation_issued: bool
    internal_notes: str | None = Field(default=None, max_length=1000)


class EventBookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    enquiry_id: uuid.UUID | None
    hold_id: uuid.UUID | None
    event_date: date
    customer_name: str
    customer_email: str
    customer_phone: str
    event_type: str
    city: str
    venue: str
    advance_verified: bool
    written_confirmation_issued: bool
    status: str
    internal_notes: str | None
    confirmed_at: datetime


class AdminCalendarOut(BaseModel):
    year: int
    month: int
    blocks: list[EventDateBlockOut]
    holds: list[EventDateHoldOut]
    bookings: list[EventBookingOut]
