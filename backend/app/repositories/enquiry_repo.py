import uuid
from datetime import date

from sqlalchemy import CursorResult, and_, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.enquiry import (
    Enquiry,
    EnquiryActivityLog,
    EnquiryNote,
    EventEnquiry,
)
from app.models.event import EventBooking


async def list_enquiries(
    db: AsyncSession,
    *,
    category: str | None = None,
    status: str | None = None,
    search: str | None = None,
    flagged_only: bool = False,
    page: int = 1,
    page_size: int = 20,
    sort_by: str = "created_at",
    sort_dir: str = "desc",
) -> tuple[list[Enquiry], int]:
    filters = []
    if category:
        filters.append(Enquiry.category == category)
    if status:
        filters.append(Enquiry.status == status)
    if flagged_only:
        filters.append(Enquiry.availability_flagged.is_(True))
    if search:
        pattern = f"%{search.strip()}%"
        filters.append(
            or_(
                Enquiry.reference_number.ilike(pattern),
                Enquiry.full_name.ilike(pattern),
                Enquiry.email.ilike(pattern),
                Enquiry.phone.ilike(pattern),
            )
        )

    count_stmt = select(func.count(Enquiry.id))
    if filters:
        count_stmt = count_stmt.where(and_(*filters))
    total = int((await db.execute(count_stmt)).scalar_one())

    sort_col = {
        "created_at": Enquiry.created_at,
        "updated_at": Enquiry.updated_at,
        "follow_up_date": Enquiry.follow_up_date,
        "status": Enquiry.status,
    }.get(sort_by, Enquiry.created_at)
    order_expr = sort_col.asc() if sort_dir == "asc" else sort_col.desc()

    stmt = (
        select(Enquiry)
        .options(selectinload(Enquiry.hardware_detail), selectinload(Enquiry.event_detail))
        .order_by(order_expr)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    if filters:
        stmt = stmt.where(and_(*filters))
    items = list((await db.execute(stmt)).scalars().all())
    return items, total


async def get_enquiry_detail(db: AsyncSession, enquiry_id: uuid.UUID) -> Enquiry | None:
    stmt = (
        select(Enquiry)
        .options(
            selectinload(Enquiry.hardware_detail),
            selectinload(Enquiry.event_detail),
            selectinload(Enquiry.notes),
            selectinload(Enquiry.activity_logs),
        )
        .where(Enquiry.id == enquiry_id)
    )
    return (await db.execute(stmt)).scalar_one_or_none()


async def flag_pending_event_enquiries_for_dates(
    db: AsyncSession, target_dates: list[date], exclude_enquiry_id: uuid.UUID | None = None
) -> int:
    if not target_dates:
        return 0
    subq = select(EventEnquiry.enquiry_id).where(EventEnquiry.event_date.in_(target_dates))
    conditions = [
        Enquiry.id.in_(subq),
        Enquiry.category == "event",
        Enquiry.status.notin_(["Confirmed", "Completed", "Cancelled", "Lost"]),
    ]
    if exclude_enquiry_id is not None:
        conditions.append(Enquiry.id != exclude_enquiry_id)
    stmt = update(Enquiry).where(and_(*conditions)).values(availability_flagged=True)
    res = await db.execute(stmt)
    assert isinstance(res, CursorResult)
    return int(res.rowcount or 0)


async def add_note(
    db: AsyncSession,
    enquiry_id: uuid.UUID,
    author_id: uuid.UUID | None,
    author_name: str,
    content: str,
) -> EnquiryNote:
    note = EnquiryNote(
        enquiry_id=enquiry_id,
        author_id=author_id,
        author_name=author_name,
        content=content,
    )
    db.add(note)
    await db.flush()
    return note


async def add_activity_log(
    db: AsyncSession,
    enquiry_id: uuid.UUID,
    actor_id: uuid.UUID | None,
    actor_name: str,
    action: str,
    details: dict | None = None,
) -> EnquiryActivityLog:
    log = EnquiryActivityLog(
        enquiry_id=enquiry_id,
        actor_id=actor_id,
        actor_name=actor_name,
        action=action,
        details=details or {},
    )
    db.add(log)
    await db.flush()
    return log


async def get_dashboard_stats(db: AsyncSession, today: date) -> dict[str, int]:
    total_enquiries = int((await db.execute(select(func.count(Enquiry.id)))).scalar_one())
    new_enquiries = int(
        (
            await db.execute(select(func.count(Enquiry.id)).where(Enquiry.status == "New"))
        ).scalar_one()
    )
    pending_follow_ups = int(
        (
            await db.execute(
                select(func.count(Enquiry.id)).where(
                    and_(
                        Enquiry.follow_up_date.is_not(None),
                        Enquiry.follow_up_date <= today,
                        Enquiry.status.notin_(["Completed", "Delivered", "Cancelled", "Lost"]),
                    )
                )
            )
        ).scalar_one()
    )
    hardware_leads = int(
        (
            await db.execute(
                select(func.count(Enquiry.id)).where(Enquiry.category == "hardware")
            )
        ).scalar_one()
    )
    event_enquiries = int(
        (
            await db.execute(select(func.count(Enquiry.id)).where(Enquiry.category == "event"))
        ).scalar_one()
    )
    confirmed_bookings = int(
        (
            await db.execute(
                select(func.count(EventBooking.id)).where(EventBooking.status == "confirmed")
            )
        ).scalar_one()
    )
    upcoming_events = int(
        (
            await db.execute(
                select(func.count(EventBooking.id)).where(
                    and_(EventBooking.status == "confirmed", EventBooking.event_date >= today)
                )
            )
        ).scalar_one()
    )
    flagged_event_enquiries = int(
        (
            await db.execute(
                select(func.count(Enquiry.id)).where(Enquiry.availability_flagged.is_(True))
            )
        ).scalar_one()
    )
    return {
        "total_enquiries": total_enquiries,
        "new_enquiries": new_enquiries,
        "pending_follow_ups": pending_follow_ups,
        "hardware_leads": hardware_leads,
        "event_enquiries": event_enquiries,
        "confirmed_bookings": confirmed_bookings,
        "upcoming_events": upcoming_events,
        "flagged_event_enquiries": flagged_event_enquiries,
    }
