import uuid

from fastapi import APIRouter, status

from app.core.database import DbSession
from app.core.exceptions import ConflictError, NotFoundError
from app.dependencies.auth import CurrentAdminDep
from app.repositories import hardware_repo
from app.schemas.hardware import (
    HardwareProductCreate,
    HardwareProductOut,
    HardwareProductUpdate,
)

router = APIRouter(prefix="/admin/hardware", tags=["Admin Hardware"])


@router.get("/products")
async def list_admin_hardware_products(
    db: DbSession,
    _admin: CurrentAdminDep,
) -> list[HardwareProductOut]:
    products = await hardware_repo.list_products(db, published_only=False)
    return [HardwareProductOut.model_validate(p) for p in products]


@router.post("/products", status_code=status.HTTP_201_CREATED)
async def create_admin_hardware_product(
    payload: HardwareProductCreate,
    db: DbSession,
    _admin: CurrentAdminDep,
) -> HardwareProductOut:
    existing = await hardware_repo.get_product_by_slug(db, payload.slug, published_only=False)
    if existing is not None:
        raise ConflictError(f"A hardware product with slug '{payload.slug}' already exists")
    product = await hardware_repo.create_product(db, payload)
    await db.commit()
    refreshed = await hardware_repo.get_product_by_id(db, product.id)
    return HardwareProductOut.model_validate(refreshed)


@router.patch("/products/{product_id}")
async def update_admin_hardware_product(
    product_id: uuid.UUID,
    payload: HardwareProductUpdate,
    db: DbSession,
    _admin: CurrentAdminDep,
) -> HardwareProductOut:
    product = await hardware_repo.get_product_by_id(db, product_id)
    if product is None:
        raise NotFoundError("Hardware product not found")
    if payload.slug and payload.slug != product.slug:
        conflict = await hardware_repo.get_product_by_slug(db, payload.slug, published_only=False)
        if conflict is not None:
            raise ConflictError(f"A hardware product with slug '{payload.slug}' already exists")
    updated = await hardware_repo.update_product(db, product, payload)
    await db.commit()
    refreshed = await hardware_repo.get_product_by_id(db, updated.id)
    return HardwareProductOut.model_validate(refreshed)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_hardware_product(
    product_id: uuid.UUID,
    db: DbSession,
    _admin: CurrentAdminDep,
) -> None:
    product = await hardware_repo.get_product_by_id(db, product_id)
    if product is None:
        raise NotFoundError("Hardware product not found")
    await hardware_repo.delete_product(db, product)
    await db.commit()
