from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request, status

from app.core.config import Settings, get_settings
from app.core.database import DbSession
from app.core.exceptions import NotFoundError, TooManyRequestsError
from app.core.security import public_enquiry_limiter
from app.repositories import hardware_repo
from app.schemas.common import SiteConfigResponse
from app.schemas.enquiry import (
    EnquirySubmissionReceipt,
    EventEnquiryCreate,
    HardwareEnquiryCreate,
)
from app.schemas.event import PublicAvailabilityMonthOut
from app.schemas.hardware import HardwareProductOut
from app.services import availability_service, enquiry_service
from app.utils.time import ist_today

router = APIRouter(prefix="/public", tags=["Public"])


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


@router.get("/site-config")
async def get_site_config(
    settings: Annotated[Settings, Depends(get_settings)],
) -> SiteConfigResponse:
    return SiteConfigResponse(
        brand_name=settings.BRAND_NAME,
        brand_tagline=settings.BRAND_TAGLINE,
        contact_email=settings.CONTACT_EMAIL,
        contact_phone=settings.CONTACT_PHONE,
        business_location=settings.BUSINESS_LOCATION,
        timezone=settings.TIMEZONE,
    )


@router.get("/hardware/products")
async def list_public_hardware_products(db: DbSession) -> list[HardwareProductOut]:
    products = await hardware_repo.list_products(db, published_only=True)
    return [HardwareProductOut.model_validate(p) for p in products]


@router.get("/hardware/products/{slug}")
async def get_public_hardware_product(slug: str, db: DbSession) -> HardwareProductOut:
    product = await hardware_repo.get_product_by_slug(db, slug, published_only=True)
    if product is None:
        raise NotFoundError("Hardware product not found")
    return HardwareProductOut.model_validate(product)


@router.post("/enquiries/hardware", status_code=status.HTTP_201_CREATED)
async def create_hardware_enquiry(
    request: Request,
    payload: HardwareEnquiryCreate,
    db: DbSession,
    settings: Annotated[Settings, Depends(get_settings)],
) -> EnquirySubmissionReceipt:
    if not public_enquiry_limiter.allow(f"hw:{_client_key(request)}"):
        raise TooManyRequestsError()
    return await enquiry_service.submit_hardware_enquiry(db, payload, settings)


@router.post("/enquiries/events", status_code=status.HTTP_201_CREATED)
async def create_event_enquiry(
    request: Request,
    payload: EventEnquiryCreate,
    db: DbSession,
    settings: Annotated[Settings, Depends(get_settings)],
) -> EnquirySubmissionReceipt:
    if not public_enquiry_limiter.allow(f"ev:{_client_key(request)}"):
        raise TooManyRequestsError()
    return await enquiry_service.submit_event_enquiry(db, payload, settings)


@router.get("/events/availability")
async def get_public_event_availability(
    db: DbSession,
    year: Annotated[int | None, Query(ge=2024, le=2035)] = None,
    month: Annotated[int | None, Query(ge=1, le=12)] = None,
) -> PublicAvailabilityMonthOut:
    today = ist_today()
    target_year = year or today.year
    target_month = month or today.month
    return await availability_service.get_public_month_availability(db, target_year, target_month)
