import uuid
from typing import Annotated

from fastapi import APIRouter, Query, status

from app.core.database import DbSession
from app.dependencies.auth import CurrentAdminDep
from app.schemas.event import (
    AdminCalendarOut,
    ConfirmBookingInput,
    DirectBookingCreate,
    EventBookingOut,
    EventDateBlockCreate,
    EventDateBlockOut,
    EventDateHoldCreate,
    EventDateHoldOut,
)
from app.services import availability_service
from app.utils.time import ist_today

router = APIRouter(prefix="/admin/events", tags=["Admin Events & Availability"])


@router.get("/calendar")
async def get_admin_calendar(
    db: DbSession,
    _admin: CurrentAdminDep,
    year: Annotated[int | None, Query(ge=2024, le=2035)] = None,
    month: Annotated[int | None, Query(ge=1, le=12)] = None,
) -> AdminCalendarOut:
    today = ist_today()
    return await availability_service.get_admin_calendar(
        db, year or today.year, month or today.month
    )


@router.post("/blocks", status_code=status.HTTP_201_CREATED)
async def create_event_block(
    payload: EventDateBlockCreate,
    db: DbSession,
    admin: CurrentAdminDep,
) -> EventDateBlockOut:
    block = await availability_service.create_block(db, payload, admin)
    return EventDateBlockOut.model_validate(block)


@router.delete("/blocks/{block_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_event_block(
    block_id: uuid.UUID,
    db: DbSession,
    _admin: CurrentAdminDep,
) -> None:
    await availability_service.delete_block(db, block_id)


@router.post("/holds", status_code=status.HTTP_201_CREATED)
async def create_event_hold(
    payload: EventDateHoldCreate,
    db: DbSession,
    admin: CurrentAdminDep,
) -> EventDateHoldOut:
    hold = await availability_service.create_hold(db, payload, admin)
    return EventDateHoldOut.model_validate(hold)


@router.post("/holds/{hold_id}/release")
async def release_event_hold(
    hold_id: uuid.UUID,
    db: DbSession,
    admin: CurrentAdminDep,
) -> EventDateHoldOut:
    hold = await availability_service.release_hold(db, hold_id, admin)
    return EventDateHoldOut.model_validate(hold)


@router.post("/holds/{hold_id}/confirm", status_code=status.HTTP_201_CREATED)
async def confirm_hold_booking(
    hold_id: uuid.UUID,
    payload: ConfirmBookingInput,
    db: DbSession,
    admin: CurrentAdminDep,
) -> EventBookingOut:
    booking = await availability_service.confirm_hold_to_booking(db, hold_id, payload, admin)
    return EventBookingOut.model_validate(booking)


@router.post("/bookings", status_code=status.HTTP_201_CREATED)
async def create_direct_booking(
    payload: DirectBookingCreate,
    db: DbSession,
    admin: CurrentAdminDep,
) -> EventBookingOut:
    booking = await availability_service.create_direct_booking(db, payload, admin)
    return EventBookingOut.model_validate(booking)


@router.post("/bookings/{booking_id}/cancel")
async def cancel_event_booking(
    booking_id: uuid.UUID,
    db: DbSession,
    admin: CurrentAdminDep,
) -> EventBookingOut:
    booking = await availability_service.cancel_booking(db, booking_id, admin)
    return EventBookingOut.model_validate(booking)
