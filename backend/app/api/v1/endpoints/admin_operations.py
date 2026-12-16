import math
import uuid
from typing import Annotated, Any

from fastapi import APIRouter, Query, status
from fastapi.responses import Response
from sqlalchemy import select

from app.core.database import DbSession
from app.core.exceptions import NotFoundError
from app.dependencies.auth import CurrentAdminDep
from app.models.operations import BusinessSetting
from app.repositories import enquiry_repo
from app.schemas.auth import BusinessSettingUpdate
from app.schemas.common import PaginatedMeta
from app.schemas.enquiry import (
    DashboardStatsOut,
    EnquiryDetailOut,
    EnquiryNoteCreate,
    EnquiryNoteOut,
    EnquirySummaryOut,
    EnquiryUpdateInput,
    PaginatedEnquiriesOut,
)
from app.services import enquiry_service
from app.utils.time import ist_today

router = APIRouter(prefix="/admin", tags=["Admin Operations"])


@router.get("/dashboard")
async def get_dashboard_stats(
    db: DbSession,
    _admin: CurrentAdminDep,
) -> DashboardStatsOut:
    stats = await enquiry_repo.get_dashboard_stats(db, ist_today())
    return DashboardStatsOut(**stats)


@router.get("/enquiries")
async def list_admin_enquiries(
    db: DbSession,
    _admin: CurrentAdminDep,
    category: Annotated[str | None, Query(pattern=r"^(hardware|event)$")] = None,
    enquiry_status: Annotated[str | None, Query(alias="status")] = None,
    search: Annotated[str | None, Query(max_length=120)] = None,
    flagged_only: bool = False,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
    sort_by: Annotated[str, Query()] = "created_at",
    sort_dir: Annotated[str, Query(pattern=r"^(asc|desc)$")] = "desc",
) -> PaginatedEnquiriesOut:
    items, total = await enquiry_repo.list_enquiries(
        db,
        category=category,
        status=enquiry_status,
        search=search,
        flagged_only=flagged_only,
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        sort_dir=sort_dir,
    )
    total_pages = math.ceil(total / page_size) if total > 0 else 0
    return PaginatedEnquiriesOut(
        items=[EnquirySummaryOut.model_validate(item) for item in items],
        meta=PaginatedMeta(total=total, page=page, page_size=page_size, total_pages=total_pages),
    )


@router.get("/enquiries/export")
async def export_enquiries_csv(
    db: DbSession,
    _admin: CurrentAdminDep,
    category: Annotated[str | None, Query(pattern=r"^(hardware|event)$")] = None,
    enquiry_status: Annotated[str | None, Query(alias="status")] = None,
    search: Annotated[str | None, Query(max_length=120)] = None,
) -> Response:
    items, _ = await enquiry_repo.list_enquiries(
        db,
        category=category,
        status=enquiry_status,
        search=search,
        page=1,
        page_size=5000,
    )
    csv_data = enquiry_service.export_enquiries_csv(items)
    return Response(
        content=csv_data,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="enquiries-export.csv"'},
    )


@router.get("/enquiries/{enquiry_id}")
async def get_admin_enquiry_detail(
    enquiry_id: uuid.UUID,
    db: DbSession,
    _admin: CurrentAdminDep,
) -> EnquiryDetailOut:
    enquiry = await enquiry_repo.get_enquiry_detail(db, enquiry_id)
    if enquiry is None:
        raise NotFoundError("Enquiry not found")
    return EnquiryDetailOut.model_validate(enquiry)


@router.patch("/enquiries/{enquiry_id}")
async def update_admin_enquiry(
    enquiry_id: uuid.UUID,
    payload: EnquiryUpdateInput,
    db: DbSession,
    admin: CurrentAdminDep,
) -> EnquiryDetailOut:
    enquiry = await enquiry_service.update_enquiry(db, enquiry_id, payload, admin)
    return EnquiryDetailOut.model_validate(enquiry)


@router.post("/enquiries/{enquiry_id}/notes", status_code=status.HTTP_201_CREATED)
async def add_enquiry_note(
    enquiry_id: uuid.UUID,
    payload: EnquiryNoteCreate,
    db: DbSession,
    admin: CurrentAdminDep,
) -> EnquiryNoteOut:
    enquiry = await enquiry_repo.get_enquiry_detail(db, enquiry_id)
    if enquiry is None:
        raise NotFoundError("Enquiry not found")
    note = await enquiry_repo.add_note(
        db,
        enquiry_id=enquiry.id,
        author_id=admin.id,
        author_name=admin.full_name,
        content=payload.content.strip(),
    )
    await enquiry_repo.add_activity_log(
        db,
        enquiry_id=enquiry.id,
        actor_id=admin.id,
        actor_name=admin.full_name,
        action="note_added",
        details={"note_preview": payload.content.strip()[:80]},
    )
    await db.commit()
    await db.refresh(note)
    return EnquiryNoteOut.model_validate(note)


@router.get("/settings")
async def get_business_settings(
    db: DbSession,
    _admin: CurrentAdminDep,
) -> dict[str, Any]:
    rows = (await db.execute(select(BusinessSetting))).scalars().all()
    return {row.key: row.value for row in rows}


@router.put("/settings/{key}")
async def upsert_business_setting(
    key: str,
    payload: BusinessSettingUpdate,
    db: DbSession,
    _admin: CurrentAdminDep,
) -> dict[str, Any]:
    existing = (
        await db.execute(select(BusinessSetting).where(BusinessSetting.key == key))
    ).scalar_one_or_none()
    if existing is None:
        existing = BusinessSetting(key=key, value=payload.value)
        db.add(existing)
    else:
        existing.value = payload.value
    await db.commit()
    return {"key": existing.key, "value": existing.value}
