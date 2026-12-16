import uuid
from datetime import date, datetime, timedelta

from sqlalchemy import CursorResult, and_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.event import EventBooking, EventDateBlock, EventDateHold


async def expire_stale_holds(db: AsyncSession, now: datetime) -> int:
    stmt = (
        update(EventDateHold)
        .where(and_(EventDateHold.status == "active", EventDateHold.expires_at <= now))
        .values(status="expired")
    )
    result = await db.execute(stmt)
    assert isinstance(result, CursorResult)
    return int(result.rowcount or 0)


async def list_blocks_in_range(
    db: AsyncSession, start_date: date, end_date: date
) -> list[EventDateBlock]:
    stmt = (
        select(EventDateBlock)
        .where(and_(EventDateBlock.start_date <= end_date, EventDateBlock.end_date >= start_date))
        .order_by(EventDateBlock.start_date.asc())
    )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def list_holds_in_range(
    db: AsyncSession, start_date: date, end_date: date
) -> list[EventDateHold]:
    stmt = (
        select(EventDateHold)
        .where(and_(EventDateHold.event_date >= start_date, EventDateHold.event_date <= end_date))
        .order_by(EventDateHold.event_date.asc())
    )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def list_bookings_in_range(
    db: AsyncSession, start_date: date, end_date: date
) -> list[EventBooking]:
    stmt = (
        select(EventBooking)
        .where(and_(EventBooking.event_date >= start_date, EventBooking.event_date <= end_date))
        .order_by(EventBooking.event_date.asc())
    )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_unavailable_dates_in_range(
    db: AsyncSession, start_date: date, end_date: date, now: datetime
) -> set[date]:
    await expire_stale_holds(db, now)

    unavailable: set[date] = set()

    blocks = await list_blocks_in_range(db, start_date, end_date)
    for block in blocks:
        cur = max(block.start_date, start_date)
        limit = min(block.end_date, end_date)
        while cur <= limit:
            unavailable.add(cur)
            cur += timedelta(days=1)

    holds_stmt = select(EventDateHold.event_date).where(
        and_(
            EventDateHold.event_date >= start_date,
            EventDateHold.event_date <= end_date,
            EventDateHold.status == "active",
            EventDateHold.expires_at > now,
        )
    )
    for row in (await db.execute(holds_stmt)).scalars().all():
        unavailable.add(row)

    bookings_stmt = select(EventBooking.event_date).where(
        and_(
            EventBooking.event_date >= start_date,
            EventBooking.event_date <= end_date,
            EventBooking.status == "confirmed",
        )
    )
    for row in (await db.execute(bookings_stmt)).scalars().all():
        unavailable.add(row)

    return unavailable


async def get_block_by_id(db: AsyncSession, block_id: uuid.UUID) -> EventDateBlock | None:
    return (
        await db.execute(select(EventDateBlock).where(EventDateBlock.id == block_id))
    ).scalar_one_or_none()


async def get_hold_by_id(db: AsyncSession, hold_id: uuid.UUID) -> EventDateHold | None:
    return (
        await db.execute(select(EventDateHold).where(EventDateHold.id == hold_id))
    ).scalar_one_or_none()


async def get_booking_by_id(db: AsyncSession, booking_id: uuid.UUID) -> EventBooking | None:
    return (
        await db.execute(select(EventBooking).where(EventBooking.id == booking_id))
    ).scalar_one_or_none()
