from datetime import date, timedelta

import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.integrations.notifications import NotificationService
from app.models.admin import AdminUser
from app.models.enquiry import Enquiry
from app.models.event import EventDateHold
from app.models.operations import NotificationLog
from app.utils.time import utc_now


async def _login_admin(client: AsyncClient, email: str, password: str) -> str:
    res = await client.post(
        "/api/v1/admin/auth/login",
        json={"email": email, "password": password},
    )
    assert res.status_code == 200
    return res.json()["csrf_token"]


@pytest.mark.asyncio
async def test_hardware_enquiry_submission_and_spam_protection(client: AsyncClient) -> None:
    # Invalid payload
    bad_res = await client.post(
        "/api/v1/public/enquiries/hardware",
        json={"full_name": "A", "email": "not-an-email"},
    )
    assert bad_res.status_code == 422

    # Honeypot triggered
    spam_res = await client.post(
        "/api/v1/public/enquiries/hardware",
        json={
            "full_name": "Bot User",
            "email": "bot@example.com",
            "phone": "+91 9820011223",
            "product_name": "FTF Noir Pro Tower",
            "quantity": 1,
            "delivery_city": "Mumbai",
            "delivery_state": "Maharashtra",
            "website": "https://spam.example.com",
        },
    )
    assert spam_res.status_code == 400
    assert spam_res.json()["code"] == "spam_detected"

    # Valid submission
    ok_res = await client.post(
        "/api/v1/public/enquiries/hardware",
        json={
            "full_name": "Rohan Kulkarni",
            "email": "rohan@studio.in",
            "phone": "+91 9820011223",
            "product_name": "FTF Noir Pro Tower",
            "quantity": 2,
            "delivery_city": "Pune",
            "delivery_state": "Maharashtra",
            "business_name": "Kulkarni Events",
        },
    )
    assert ok_res.status_code == 201
    data = ok_res.json()
    assert data["reference_number"].startswith("HW-")
    assert data["category"] == "hardware"
    assert data["status"] == "New"


@pytest.mark.asyncio
async def test_notification_failure_does_not_invalidate_enquiry(
    client: AsyncClient, db_session: AsyncSession, monkeypatch: pytest.MonkeyPatch
) -> None:
    async def failing_send_email(self, recipient: str, subject: str, body: str):
        return "failed", "Simulated SMTP connection refused"

    monkeypatch.setattr(NotificationService, "_send_email", failing_send_email)
    client._transport.app.dependency_overrides[get_settings] = lambda: Settings(  # type: ignore[attr-defined]
        DATABASE_URL="sqlite+aiosqlite:///:memory:",
        NOTIFICATIONS_ENABLED=True,
        SMTP_HOST="smtp.invalid.local",
        ADMIN_NOTIFICATION_EMAIL="ops@framethefit.in",
    )

    res = await client.post(
        "/api/v1/public/enquiries/hardware",
        json={
            "full_name": "Meera Nair",
            "email": "meera@example.in",
            "phone": "+91 9811122334",
            "product_name": "FTF Compact Roamer",
            "quantity": 1,
            "delivery_city": "Kochi",
            "delivery_state": "Kerala",
        },
    )
    assert res.status_code == 201
    ref = res.json()["reference_number"]

    enq = (
        await db_session.execute(select(Enquiry).where(Enquiry.reference_number == ref))
    ).scalar_one()
    assert enq.full_name == "Meera Nair"

    logs = (
        await db_session.execute(
            select(NotificationLog).where(NotificationLog.enquiry_id == enq.id)
        )
    ).scalars().all()
    assert len(logs) == 2
    assert all(log.status == "failed" for log in logs)


@pytest.mark.asyncio
async def test_admin_auth_csrf_and_hardware_crud(
    client: AsyncClient, admin_user: AdminUser
) -> None:
    # Unauthorized access rejected
    unauth = await client.get("/api/v1/admin/dashboard")
    assert unauth.status_code == 401

    csrf = await _login_admin(client, admin_user.email, "StrongPass123!")

    # Missing CSRF rejected on state-changing endpoint
    no_csrf = await client.post(
        "/api/v1/admin/hardware/products",
        json={
            "name": "Test Booth",
            "slug": "test-booth",
            "description": "A test booth enclosure for integration tests.",
        },
    )
    assert no_csrf.status_code == 403

    # Create unpublished product
    create_res = await client.post(
        "/api/v1/admin/hardware/products",
        headers={"X-CSRF-Token": csrf},
        json={
            "name": "Test Booth",
            "slug": "test-booth",
            "description": "A test booth enclosure for integration tests.",
            "is_published": False,
        },
    )
    assert create_res.status_code == 201
    product_id = create_res.json()["id"]

    # Public should not see unpublished product
    pub_list = await client.get("/api/v1/public/hardware/products")
    assert pub_list.status_code == 200
    assert all(p["slug"] != "test-booth" for p in pub_list.json())

    # Publish product
    patch_res = await client.patch(
        f"/api/v1/admin/hardware/products/{product_id}",
        headers={"X-CSRF-Token": csrf},
        json={"is_published": True},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["is_published"] is True

    pub_detail = await client.get("/api/v1/public/hardware/products/test-booth")
    assert pub_detail.status_code == 200
    assert pub_detail.json()["name"] == "Test Booth"


@pytest.mark.asyncio
async def test_enquiry_status_transitions_and_notes(
    client: AsyncClient, admin_user: AdminUser
) -> None:
    sub = await client.post(
        "/api/v1/public/enquiries/hardware",
        json={
            "full_name": "Vikram Shah",
            "email": "vikram@example.in",
            "phone": "+91 9820099887",
            "product_name": "FTF Noir Pro Tower",
            "quantity": 1,
            "delivery_city": "Ahmedabad",
            "delivery_state": "Gujarat",
        },
    )
    enquiry_id = sub.json()["id"]

    csrf = await _login_admin(client, admin_user.email, "StrongPass123!")

    # Invalid transition: New -> Delivered
    bad_transition = await client.patch(
        f"/api/v1/admin/enquiries/{enquiry_id}",
        headers={"X-CSRF-Token": csrf},
        json={"status": "Delivered"},
    )
    assert bad_transition.status_code == 400
    assert bad_transition.json()["code"] == "invalid_status_transition"

    # Valid transition: New -> Contacted
    ok_transition = await client.patch(
        f"/api/v1/admin/enquiries/{enquiry_id}",
        headers={"X-CSRF-Token": csrf},
        json={"status": "Contacted"},
    )
    assert ok_transition.status_code == 200
    assert ok_transition.json()["status"] == "Contacted"

    # Add note
    note_res = await client.post(
        f"/api/v1/admin/enquiries/{enquiry_id}/notes",
        headers={"X-CSRF-Token": csrf},
        json={"content": "Called customer, prefers Canon DSLR option."},
    )
    assert note_res.status_code == 201


@pytest.mark.asyncio
async def test_availability_blocks_holds_expiry_and_booking_conflicts(
    client: AsyncClient, admin_user: AdminUser, db_session: AsyncSession
) -> None:
    target_date = date(2027, 2, 14)
    block_date = date(2027, 2, 20)

    # Submit event enquiry for target_date (does NOT reserve the date)
    ev_res = await client.post(
        "/api/v1/public/enquiries/events",
        json={
            "full_name": "Ananya Kapoor",
            "email": "ananya@example.in",
            "phone": "+91 9810011223",
            "event_type": "Wedding Reception",
            "event_date": target_date.isoformat(),
            "city": "Jaipur",
            "venue": "Rambagh Palace",
            "guest_count": 300,
        },
    )
    assert ev_res.status_code == 201
    enquiry_id = ev_res.json()["id"]

    # Public availability should still show target_date as available
    avail_before = await client.get("/api/v1/public/events/availability?year=2027&month=2")
    assert avail_before.status_code == 200
    days_before = {d["date"]: d["status"] for d in avail_before.json()["days"]}
    assert days_before[target_date.isoformat()] == "available"

    csrf = await _login_admin(client, admin_user.email, "StrongPass123!")

    # Admin blocks block_date with internal reason
    block_res = await client.post(
        "/api/v1/admin/events/blocks",
        headers={"X-CSRF-Token": csrf},
        json={
            "start_date": block_date.isoformat(),
            "end_date": block_date.isoformat(),
            "block_type": "maintenance",
            "internal_reason": "Annual strobe calibration — private",
        },
    )
    assert block_res.status_code == 201

    # Public availability shows unavailable ONLY, with no internal_reason leaked
    avail_after_block = await client.get("/api/v1/public/events/availability?year=2027&month=2")
    raw_text = avail_after_block.text
    assert "calibration" not in raw_text
    assert "Ananya" not in raw_text
    days_after_block = {d["date"]: d["status"] for d in avail_after_block.json()["days"]}
    assert days_after_block[block_date.isoformat()] == "unavailable"

    # Create temporary hold for target_date
    hold_res = await client.post(
        "/api/v1/admin/events/holds",
        headers={"X-CSRF-Token": csrf},
        json={
            "event_date": target_date.isoformat(),
            "enquiry_id": enquiry_id,
            "expires_at": (utc_now() + timedelta(hours=24)).isoformat(),
            "internal_notes": "Waiting on 50% advance",
        },
    )
    assert hold_res.status_code == 201
    hold_id = hold_res.json()["id"]

    # Conflicting hold on same date must fail (409)
    conflict_hold = await client.post(
        "/api/v1/admin/events/holds",
        headers={"X-CSRF-Token": csrf},
        json={
            "event_date": target_date.isoformat(),
            "expires_at": (utc_now() + timedelta(hours=12)).isoformat(),
        },
    )
    assert conflict_hold.status_code == 409

    # Confirming without advance_verified + written_confirmation_issued must fail
    bad_confirm = await client.post(
        f"/api/v1/admin/events/holds/{hold_id}/confirm",
        headers={"X-CSRF-Token": csrf},
        json={"advance_verified": True, "written_confirmation_issued": False},
    )
    assert bad_confirm.status_code == 400

    # Confirm with both verified
    ok_confirm = await client.post(
        f"/api/v1/admin/events/holds/{hold_id}/confirm",
        headers={"X-CSRF-Token": csrf},
        json={"advance_verified": True, "written_confirmation_issued": True},
    )
    assert ok_confirm.status_code == 201
    assert ok_confirm.json()["status"] == "confirmed"

    # Direct booking on already confirmed date must fail
    conflict_booking = await client.post(
        "/api/v1/admin/events/bookings",
        headers={"X-CSRF-Token": csrf},
        json={
            "event_date": target_date.isoformat(),
            "customer_name": "Other Client",
            "customer_email": "other@example.in",
            "customer_phone": "+91 9999988888",
            "event_type": "Corporate",
            "city": "Delhi",
            "venue": "Taj",
            "advance_verified": True,
            "written_confirmation_issued": True,
        },
    )
    assert conflict_booking.status_code == 409

    # Test expired hold stops affecting availability
    expired_date = date(2027, 2, 25)
    db_session.add(
        EventDateHold(
            event_date=expired_date,
            status="active",
            expires_at=utc_now() - timedelta(hours=1),
        )
    )
    await db_session.commit()

    avail_exp = await client.get("/api/v1/public/events/availability?year=2027&month=2")
    days_exp = {d["date"]: d["status"] for d in avail_exp.json()["days"]}
    assert days_exp[expired_date.isoformat()] == "available"


@pytest.mark.asyncio
async def test_vercel_health_csv_sanitization_block_conflict_and_prod_secret(
    client: AsyncClient, admin_user: AdminUser
) -> None:
    # /api/health works for Vercel /api/* routing
    health_res = await client.get("/api/health")
    assert health_res.status_code == 200
    assert health_res.json()["status"] == "ok"

    # Production mode rejects default / placeholder SECRET_KEY
    with pytest.raises(ValueError, match="SECRET_KEY"):
        Settings(APP_ENV="production", _env_file=None)  # type: ignore[call-arg]

    # CSV formula injection neutralization
    sub = await client.post(
        "/api/v1/public/enquiries/hardware",
        json={
            "full_name": "=CMD|' /C calc'!A0",
            "email": "csv@example.in",
            "phone": "+91 9820011223",
            "product_name": "FTF Noir Pro Tower",
            "quantity": 1,
            "delivery_city": "Mumbai",
            "delivery_state": "Maharashtra",
        },
    )
    assert sub.status_code == 201

    csrf = await _login_admin(client, admin_user.email, "StrongPass123!")
    csv_res = await client.get("/api/v1/admin/enquiries/export")
    assert csv_res.status_code == 200
    assert "'=CMD" in csv_res.text

    # Confirm a booking, then verify blocking that date fails (409)
    booked_date = date(2027, 3, 10)
    bk_res = await client.post(
        "/api/v1/admin/events/bookings",
        headers={"X-CSRF-Token": csrf},
        json={
            "event_date": booked_date.isoformat(),
            "customer_name": "Booked Client",
            "customer_email": "booked@example.in",
            "customer_phone": "+91 9820011223",
            "event_type": "Wedding",
            "city": "Mumbai",
            "venue": "Taj Lands End",
            "advance_verified": True,
            "written_confirmation_issued": True,
        },
    )
    assert bk_res.status_code == 201

    block_conflict = await client.post(
        "/api/v1/admin/events/blocks",
        headers={"X-CSRF-Token": csrf},
        json={
            "start_date": booked_date.isoformat(),
            "end_date": booked_date.isoformat(),
            "block_type": "maintenance",
            "internal_reason": "Should fail due to confirmed booking",
        },
    )
    assert block_conflict.status_code == 409
