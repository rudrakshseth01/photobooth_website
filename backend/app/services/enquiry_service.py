import csv
import io
import secrets
import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import AppError, NotFoundError
from app.integrations.notifications import NotificationService
from app.models.admin import AdminUser
from app.models.enquiry import Enquiry, EventEnquiry, HardwareEnquiry
from app.repositories import enquiry_repo, event_repo, hardware_repo
from app.schemas.enquiry import (
    EnquirySubmissionReceipt,
    EnquiryUpdateInput,
    EventEnquiryCreate,
    HardwareEnquiryCreate,
)
from app.utils.time import ist_now, utc_now

HARDWARE_TRANSITIONS: dict[str, set[str]] = {
    "New": {"Contacted", "Configuration Discussion", "Quote Sent", "Cancelled", "Lost"},
    "Contacted": {"Configuration Discussion", "Quote Sent", "Cancelled", "Lost"},
    "Configuration Discussion": {"Quote Sent", "Contacted", "Cancelled", "Lost"},
    "Quote Sent": {"Payment Pending", "Configuration Discussion", "Cancelled", "Lost"},
    "Payment Pending": {"Payment Verified", "Quote Sent", "Cancelled", "Lost"},
    "Payment Verified": {"Assembly", "Quality Check", "Cancelled"},
    "Assembly": {"Quality Check", "Cancelled"},
    "Quality Check": {"Dispatched", "Assembly"},
    "Dispatched": {"Delivered"},
    "Delivered": set(),
    "Cancelled": set(),
    "Lost": set(),
}

EVENT_TRANSITIONS: dict[str, set[str]] = {
    "New": {"Availability Review", "Contacted", "Quote Sent", "Cancelled", "Lost"},
    "Availability Review": {"Contacted", "Quote Sent", "Temporary Hold", "Cancelled", "Lost"},
    "Contacted": {
        "Availability Review",
        "Quote Sent",
        "Temporary Hold",
        "Advance Pending",
        "Cancelled",
        "Lost",
    },
    "Quote Sent": {"Temporary Hold", "Advance Pending", "Cancelled", "Lost"},
    "Temporary Hold": {"Advance Pending", "Confirmed", "Quote Sent", "Cancelled", "Lost"},
    "Advance Pending": {"Confirmed", "Temporary Hold", "Cancelled", "Lost"},
    "Confirmed": {"Completed", "Cancelled"},
    "Completed": set(),
    "Cancelled": set(),
    "Lost": set(),
}


def _generate_reference(prefix: str) -> str:
    date_part = ist_now().strftime("%Y%m%d")
    rand_part = secrets.token_hex(2).upper()
    return f"{prefix}-{date_part}-{rand_part}"


def _check_honeypot(honeypot_value: str | None) -> None:
    if honeypot_value and honeypot_value.strip():
        raise AppError("Spam check failed", code="spam_detected", status_code=400)


async def submit_hardware_enquiry(
    db: AsyncSession, payload: HardwareEnquiryCreate, settings: Settings
) -> EnquirySubmissionReceipt:
    _check_honeypot(payload.website)

    product_name = payload.product_name.strip()
    if payload.product_id is not None:
        product = await hardware_repo.get_product_by_id(db, payload.product_id)
        if product is None:
            raise NotFoundError("Selected hardware product not found")
        product_name = product.name

    enquiry = Enquiry(
        reference_number=_generate_reference("HW"),
        category="hardware",
        full_name=payload.full_name.strip(),
        email=payload.email.lower().strip(),
        phone=payload.phone.strip(),
        status="New",
        source_page=payload.source_page,
    )
    enquiry.hardware_detail = HardwareEnquiry(
        product_id=payload.product_id,
        product_name_snapshot=product_name,
        quantity=payload.quantity,
        delivery_city=payload.delivery_city.strip(),
        delivery_state=payload.delivery_state.strip(),
        business_name=payload.business_name.strip() if payload.business_name else None,
        preferred_configuration=payload.preferred_configuration,
        camera_requirements=payload.camera_requirements,
        printer_requirements=payload.printer_requirements,
        display_requirements=payload.display_requirements,
        customization_notes=payload.customization_notes,
        purchase_timeline=payload.purchase_timeline,
        additional_notes=payload.additional_notes,
    )
    db.add(enquiry)
    await db.flush()
    await enquiry_repo.add_activity_log(
        db,
        enquiry_id=enquiry.id,
        actor_id=None,
        actor_name="Public Website",
        action="enquiry_submitted",
        details={"category": "hardware", "product": product_name, "quantity": payload.quantity},
    )
    await db.commit()
    await db.refresh(enquiry)

    notifier = NotificationService(settings)
    await notifier.notify_enquiry_submitted(db, enquiry)
    await db.commit()

    return EnquirySubmissionReceipt(
        id=enquiry.id,
        reference_number=enquiry.reference_number,
        category="hardware",
        status=enquiry.status,
        submitted_at=enquiry.created_at,
        message=(
            "Hardware quote enquiry received. This is not an order; our team will review "
            "your configuration and respond with a formal quotation."
        ),
    )


async def submit_event_enquiry(
    db: AsyncSession, payload: EventEnquiryCreate, settings: Settings
) -> EnquirySubmissionReceipt:
    _check_honeypot(payload.website)

    unavailable = await event_repo.get_unavailable_dates_in_range(
        db, payload.event_date, payload.event_date, utc_now()
    )
    is_flagged = payload.event_date in unavailable

    enquiry = Enquiry(
        reference_number=_generate_reference("EV"),
        category="event",
        full_name=payload.full_name.strip(),
        email=payload.email.lower().strip(),
        phone=payload.phone.strip(),
        status="New",
        availability_flagged=is_flagged,
        source_page=payload.source_page,
    )
    enquiry.event_detail = EventEnquiry(
        event_type=payload.event_type.strip(),
        event_date=payload.event_date,
        city=payload.city.strip(),
        venue=payload.venue.strip(),
        guest_count=payload.guest_count,
        event_time=payload.event_time,
        duration_hours=payload.duration_hours,
        booth_preference=payload.booth_preference,
        print_requirements=payload.print_requirements,
        digital_sharing=payload.digital_sharing,
        additional_notes=payload.additional_notes,
    )
    db.add(enquiry)
    await db.flush()
    await enquiry_repo.add_activity_log(
        db,
        enquiry_id=enquiry.id,
        actor_id=None,
        actor_name="Public Website",
        action="enquiry_submitted",
        details={
            "category": "event",
            "event_date": payload.event_date.isoformat(),
            "availability_flagged": is_flagged,
        },
    )
    await db.commit()
    await db.refresh(enquiry)

    notifier = NotificationService(settings)
    await notifier.notify_enquiry_submitted(db, enquiry)
    await db.commit()

    return EnquirySubmissionReceipt(
        id=enquiry.id,
        reference_number=enquiry.reference_number,
        category="event",
        status=enquiry.status,
        submitted_at=enquiry.created_at,
        message=(
            "Event enquiry received. Submitting an enquiry does not reserve a date; "
            "our team will verify availability and send a formal quote."
        ),
    )


async def update_enquiry(
    db: AsyncSession,
    enquiry_id: uuid.UUID,
    payload: EnquiryUpdateInput,
    admin: AdminUser,
) -> Enquiry:
    enquiry = await enquiry_repo.get_enquiry_detail(db, enquiry_id)
    if enquiry is None:
        raise NotFoundError("Enquiry not found")

    if payload.status is not None and payload.status != enquiry.status:
        transitions = (
            HARDWARE_TRANSITIONS if enquiry.category == "hardware" else EVENT_TRANSITIONS
        )
        allowed = transitions.get(enquiry.status, set())
        if payload.status not in allowed:
            raise AppError(
                f"Invalid status transition from '{enquiry.status}' to '{payload.status}'",
                code="invalid_status_transition",
                status_code=400,
            )
        old_status = enquiry.status
        enquiry.status = payload.status
        await enquiry_repo.add_activity_log(
            db,
            enquiry_id=enquiry.id,
            actor_id=admin.id,
            actor_name=admin.full_name,
            action="status_changed",
            details={"from": old_status, "to": payload.status},
        )

    if "follow_up_date" in payload.model_fields_set:
        enquiry.follow_up_date = payload.follow_up_date
        await enquiry_repo.add_activity_log(
            db,
            enquiry_id=enquiry.id,
            actor_id=admin.id,
            actor_name=admin.full_name,
            action="follow_up_updated",
            details={
                "follow_up_date": (
                    payload.follow_up_date.isoformat() if payload.follow_up_date else None
                )
            },
        )

    await db.commit()
    refreshed = await enquiry_repo.get_enquiry_detail(db, enquiry_id)
    assert refreshed is not None
    return refreshed


def _sanitize_csv_cell(value: str) -> str:
    """Neutralize spreadsheet formula injection (OWASP CSV injection)."""
    if value and value[0] in ("=", "+", "-", "@", "\t", "\r"):
        return f"'{value}"
    return value


def export_enquiries_csv(enquiries: list[Enquiry]) -> str:
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(
        [
            "Reference",
            "Category",
            "Status",
            "Full Name",
            "Email",
            "Phone",
            "Follow-Up Date",
            "Availability Flagged",
            "Details",
            "Created At",
        ]
    )
    for item in enquiries:
        detail_summary = ""
        if item.category == "hardware" and item.hardware_detail:
            detail_summary = (
                f"{item.hardware_detail.product_name_snapshot} x{item.hardware_detail.quantity} "
                f"({item.hardware_detail.delivery_city}, {item.hardware_detail.delivery_state})"
            )
        elif item.category == "event" and item.event_detail:
            detail_summary = (
                f"{item.event_detail.event_type} on {item.event_detail.event_date.isoformat()} "
                f"at {item.event_detail.venue}, {item.event_detail.city} "
                f"({item.event_detail.guest_count} guests)"
            )
        writer.writerow(
            [
                _sanitize_csv_cell(item.reference_number),
                _sanitize_csv_cell(item.category),
                _sanitize_csv_cell(item.status),
                _sanitize_csv_cell(item.full_name),
                _sanitize_csv_cell(item.email),
                _sanitize_csv_cell(item.phone),
                item.follow_up_date.isoformat() if item.follow_up_date else "",
                "Yes" if item.availability_flagged else "No",
                _sanitize_csv_cell(detail_summary),
                item.created_at.isoformat(),
            ]
        )
    return buffer.getvalue()
