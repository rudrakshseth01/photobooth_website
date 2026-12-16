import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.hardware import HardwareProduct, HardwareProductImage
from app.schemas.hardware import HardwareProductCreate, HardwareProductUpdate


async def list_products(
    db: AsyncSession, *, published_only: bool = True
) -> list[HardwareProduct]:
    stmt = (
        select(HardwareProduct)
        .options(selectinload(HardwareProduct.images))
        .order_by(HardwareProduct.display_order.asc(), HardwareProduct.created_at.asc())
    )
    if published_only:
        stmt = stmt.where(HardwareProduct.is_published.is_(True))
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_product_by_slug(
    db: AsyncSession, slug: str, *, published_only: bool = True
) -> HardwareProduct | None:
    stmt = (
        select(HardwareProduct)
        .options(selectinload(HardwareProduct.images))
        .where(HardwareProduct.slug == slug)
    )
    if published_only:
        stmt = stmt.where(HardwareProduct.is_published.is_(True))
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def get_product_by_id(
    db: AsyncSession, product_id: uuid.UUID
) -> HardwareProduct | None:
    stmt = (
        select(HardwareProduct)
        .options(selectinload(HardwareProduct.images))
        .where(HardwareProduct.id == product_id)
    )
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def create_product(db: AsyncSession, payload: HardwareProductCreate) -> HardwareProduct:
    product = HardwareProduct(
        name=payload.name,
        slug=payload.slug,
        tagline=payload.tagline,
        description=payload.description,
        specifications=payload.specifications,
        configurations=payload.configurations,
        accessories=payload.accessories,
        camera_options=payload.camera_options,
        printer_options=payload.printer_options,
        display_options=payload.display_options,
        software_compatibility=payload.software_compatibility,
        warranty_info=payload.warranty_info,
        customization_info=payload.customization_info,
        is_published=payload.is_published,
        display_order=payload.display_order,
    )
    for img in payload.images:
        product.images.append(
            HardwareProductImage(
                image_url=img.image_url,
                alt_text=img.alt_text,
                is_primary=img.is_primary,
                display_order=img.display_order,
            )
        )
    db.add(product)
    await db.flush()
    await db.refresh(product, attribute_names=["images"])
    return product


async def update_product(
    db: AsyncSession, product: HardwareProduct, payload: HardwareProductUpdate
) -> HardwareProduct:
    data = payload.model_dump(exclude_unset=True, exclude={"images"})
    for field, value in data.items():
        setattr(product, field, value)

    if payload.images is not None:
        product.images.clear()
        await db.flush()
        for img in payload.images:
            product.images.append(
                HardwareProductImage(
                    image_url=img.image_url,
                    alt_text=img.alt_text,
                    is_primary=img.is_primary,
                    display_order=img.display_order,
                )
            )
    await db.flush()
    await db.refresh(product, attribute_names=["images"])
    return product


async def delete_product(db: AsyncSession, product: HardwareProduct) -> None:
    await db.delete(product)
    await db.flush()
