import calendar
import uuid
from datetime import date, timedelta

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppError, ConflictError, NotFoundError
from app.models.admin import AdminUser
from app.models.event import EventBooking, EventDateBlock, EventDateHold
from app.repositories import enquiry_repo, event_repo
from app.schemas.event import (
    AdminCalendarOut,
    ConfirmBookingInput,
    DirectBookingCreate,
    EventDateBlockCreate,
    EventDateHoldCreate,
    PublicAvailabilityDayOut,
    PublicAvailabilityMonthOut,
)
from app.utils.time import utc_now


def _month_bounds(year: int, month: int) -> tuple[date, date]:
    _, last_day = calendar.monthrange(year, month)
    return date(year, month, 1), date(year, month, last_day)


async def get_public_month_availability(
    db: AsyncSession, year: int, month: int
) -> PublicAvailabilityMonthOut:
    start_date, end_date = _month_bounds(year, month)
    unavailable = await event_repo.get_unavailable_dates_in_range(
        db, start_date, end_date, utc_now()
    )
    await db.commit()

    days: list[PublicAvailabilityDayOut] = []
    cur = start_date
    while cur <= end_date:
        days.append(
            PublicAvailabilityDayOut(
                date=cur,
                status="unavailable" if cur in unavailable else "available",
            )
        )
        cur += timedelta(days=1)

    return PublicAvailabilityMonthOut(year=year, month=month, days=days)


async def get_admin_calendar(db: AsyncSession, year: int, month: int) -> AdminCalendarOut:
    start_date, end_date = _month_bounds(year, month)
    await event_repo.expire_stale_holds(db, utc_now())
    await db.commit()

    blocks = await event_repo.list_blocks_in_range(db, start_date, end_date)
    holds = await event_repo.list_holds_in_range(db, start_date, end_date)
    bookings = await event_repo.list_bookings_in_range(db, start_date, end_date)
    return AdminCalendarOut(
        year=year,
        month=month,
        blocks=blocks,  # type: ignore[arg-type]
        holds=holds,  # type: ignore[arg-type]
        bookings=bookings,  # type: ignore[arg-type]
    )


async def create_block(
    db: AsyncSession, payload: EventDateBlockCreate, admin: AdminUser
) -> EventDateBlock:
    now = utc_now()
    await event_repo.expire_stale_holds(db, now)

    existing_bookings = await event_repo.list_bookings_in_range(
        db, payload.start_date, payload.end_date
    )
    if any(b.status == "confirmed" for b in existing_bookings):
        raise ConflictError("Cannot block dates that already have a confirmed booking")

    existing_holds = await event_repo.list_holds_in_range(
        db, payload.start_date, payload.end_date
    )
    if any(h.status == "active" and h.expires_at > now for h in existing_holds):
        raise ConflictError("Cannot block dates that currently have an active hold")

    block = EventDateBlock(
        start_date=payload.start_date,
        end_date=payload.end_date,
        block_type=payload.block_type,
        internal_reason=payload.internal_reason.strip(),
        created_by_id=admin.id,
    )
    db.add(block)
    await db.flush()

    dates: list[date] = []
    cur = payload.start_date
    while cur <= payload.end_date:
        dates.append(cur)
        cur += timedelta(days=1)
    await enquiry_repo.flag_pending_event_enquiries_for_dates(db, dates)
    await db.commit()
    await db.refresh(block)
    return block


async def delete_block(db: AsyncSession, block_id: uuid.UUID) -> None:
    block = await event_repo.get_block_by_id(db, block_id)
    if block is None:
        raise NotFoundError("Date block not found")
    await db.delete(block)
    await db.commit()


async def create_hold(
    db: AsyncSession, payload: EventDateHoldCreate, admin: AdminUser
) -> EventDateHold:
    now = utc_now()
    if payload.expires_at <= now:
        raise AppError("Hold expiry must be in the future", code="invalid_expiry", status_code=400)

    unavailable = await event_repo.get_unavailable_dates_in_range(
        db, payload.event_date, payload.event_date, now
    )
    if payload.event_date in unavailable:
        raise ConflictError("This date already has a block, active hold, or confirmed booking")

    if payload.enquiry_id is not None:
        enquiry = await enquiry_repo.get_enquiry_detail(db, payload.enquiry_id)
        if enquiry is None or enquiry.category != "event":
            raise NotFoundError("Linked event enquiry not found")
        enquiry.status = "Temporary Hold"
        await enquiry_repo.add_activity_log(
            db,
            enquiry_id=enquiry.id,
            actor_id=admin.id,
            actor_name=admin.full_name,
            action="hold_created",
            details={
                "event_date": payload.event_date.isoformat(),
                "expires_at": payload.expires_at.isoformat(),
            },
        )

    hold = EventDateHold(
        enquiry_id=payload.enquiry_id,
        event_date=payload.event_date,
        status="active",
        expires_at=payload.expires_at,
        internal_notes=payload.internal_notes,
        created_by_id=admin.id,
    )
    db.add(hold)
    try:
        await db.flush()
        await enquiry_repo.flag_pending_event_enquiries_for_dates(
            db, [payload.event_date], exclude_enquiry_id=payload.enquiry_id
        )
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise ConflictError("An active hold already exists for this date") from exc

    await db.refresh(hold)
    return hold


async def release_hold(
    db: AsyncSession, hold_id: uuid.UUID, admin: AdminUser
) -> EventDateHold:
    hold = await event_repo.get_hold_by_id(db, hold_id)
    if hold is None:
        raise NotFoundError("Hold not found")
    if hold.status != "active":
        raise AppError("Only active holds can be released", code="invalid_hold_state")

    hold.status = "released"
    if hold.enquiry_id:
        await enquiry_repo.add_activity_log(
            db,
            enquiry_id=hold.enquiry_id,
            actor_id=admin.id,
            actor_name=admin.full_name,
            action="hold_released",
            details={"event_date": hold.event_date.isoformat()},
        )
    await db.commit()
    await db.refresh(hold)
    return hold


async def confirm_hold_to_booking(
    db: AsyncSession, hold_id: uuid.UUID, payload: ConfirmBookingInput, admin: AdminUser
) -> EventBooking:
    if not payload.advance_verified or not payload.written_confirmation_issued:
        raise AppError(
            "Booking confirmation requires verified advance payment and written confirmation.",
            code="confirmation_requirements_unmet",
            status_code=400,
        )

    now = utc_now()
    await event_repo.expire_stale_holds(db, now)
    hold = await event_repo.get_hold_by_id(db, hold_id)
    if hold is None:
        raise NotFoundError("Hold not found")
    if hold.status != "active":
        raise ConflictError("Hold is no longer active")

    linked_enquiry = (
        await enquiry_repo.get_enquiry_detail(db, hold.enquiry_id) if hold.enquiry_id else None
    )
    customer_name = payload.customer_name or (linked_enquiry.full_name if linked_enquiry else None)
    customer_email = payload.customer_email or (linked_enquiry.email if linked_enquiry else None)
    customer_phone = payload.customer_phone or (linked_enquiry.phone if linked_enquiry else None)
    event_type = payload.event_type or (
        linked_enquiry.event_detail.event_type
        if linked_enquiry and linked_enquiry.event_detail
        else None
    )
    city = payload.city or (
        linked_enquiry.event_detail.city if linked_enquiry and linked_enquiry.event_detail else None
    )
    venue = payload.venue or (
        linked_enquiry.event_detail.venue
        if linked_enquiry and linked_enquiry.event_detail
        else None
    )

    if not all([customer_name, customer_email, customer_phone, event_type, city, venue]):
        raise AppError(
            "Customer and event details are required to confirm booking",
            code="missing_booking_details",
            status_code=400,
        )

    hold.status = "confirmed"
    booking = EventBooking(
        enquiry_id=hold.enquiry_id,
        hold_id=hold.id,
        event_date=hold.event_date,
        customer_name=customer_name,  # type: ignore[arg-type]
        customer_email=customer_email,  # type: ignore[arg-type]
        customer_phone=customer_phone,  # type: ignore[arg-type]
        event_type=event_type,  # type: ignore[arg-type]
        city=city,  # type: ignore[arg-type]
        venue=venue,  # type: ignore[arg-type]
        advance_verified=True,
        written_confirmation_issued=True,
        status="confirmed",
        internal_notes=payload.internal_notes,
        confirmed_by_id=admin.id,
        confirmed_at=now,
    )
    db.add(booking)

    if linked_enquiry is not None:
        linked_enquiry.status = "Confirmed"
        linked_enquiry.availability_flagged = False
        await enquiry_repo.add_activity_log(
            db,
            enquiry_id=linked_enquiry.id,
            actor_id=admin.id,
            actor_name=admin.full_name,
            action="booking_confirmed",
            details={"event_date": hold.event_date.isoformat()},
        )

    try:
        await db.flush()
        await enquiry_repo.flag_pending_event_enquiries_for_dates(
            db, [hold.event_date], exclude_enquiry_id=hold.enquiry_id
        )
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise ConflictError("A confirmed booking already exists for this date") from exc

    await db.refresh(booking)
    return booking


async def create_direct_booking(
    db: AsyncSession, payload: DirectBookingCreate, admin: AdminUser
) -> EventBooking:
    if not payload.advance_verified or not payload.written_confirmation_issued:
        raise AppError(
            "Booking confirmation requires verified advance payment and written confirmation.",
            code="confirmation_requirements_unmet",
            status_code=400,
        )

    now = utc_now()
    unavailable = await event_repo.get_unavailable_dates_in_range(
        db, payload.event_date, payload.event_date, now
    )
    if payload.event_date in unavailable:
        raise ConflictError("Date is already unavailable (blocked, held, or booked)")

    booking = EventBooking(
        enquiry_id=payload.enquiry_id,
        event_date=payload.event_date,
        customer_name=payload.customer_name,
        customer_email=payload.customer_email,
        customer_phone=payload.customer_phone,
        event_type=payload.event_type,
        city=payload.city,
        venue=payload.venue,
        advance_verified=True,
        written_confirmation_issued=True,
        status="confirmed",
        internal_notes=payload.internal_notes,
        confirmed_by_id=admin.id,
        confirmed_at=now,
    )
    db.add(booking)

    if payload.enquiry_id is not None:
        enquiry = await enquiry_repo.get_enquiry_detail(db, payload.enquiry_id)
        if enquiry is not None:
            enquiry.status = "Confirmed"
            enquiry.availability_flagged = False
            await enquiry_repo.add_activity_log(
                db,
                enquiry_id=enquiry.id,
                actor_id=admin.id,
                actor_name=admin.full_name,
                action="booking_confirmed",
                details={"event_date": payload.event_date.isoformat()},
            )

    try:
        await db.flush()
        await enquiry_repo.flag_pending_event_enquiries_for_dates(
            db, [payload.event_date], exclude_enquiry_id=payload.enquiry_id
        )
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise ConflictError("A confirmed booking already exists for this date") from exc

    await db.refresh(booking)
    return booking


async def cancel_booking(
    db: AsyncSession, booking_id: uuid.UUID, admin: AdminUser
) -> EventBooking:
    booking = await event_repo.get_booking_by_id(db, booking_id)
    if booking is None:
        raise NotFoundError("Booking not found")
    if booking.status == "cancelled":
        return booking

    booking.status = "cancelled"
    if booking.enquiry_id is not None:
        enquiry = await enquiry_repo.get_enquiry_detail(db, booking.enquiry_id)
        if enquiry is not None and enquiry.status == "Confirmed":
            enquiry.status = "Cancelled"
            await enquiry_repo.add_activity_log(
                db,
                enquiry_id=enquiry.id,
                actor_id=admin.id,
                actor_name=admin.full_name,
                action="booking_cancelled",
                details={"event_date": booking.event_date.isoformat()},
            )
    await db.commit()
    await db.refresh(booking)
    return booking
