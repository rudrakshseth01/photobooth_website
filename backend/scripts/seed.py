"""Idempotent seed script for initial admin user, booth unit, and flagship hardware product."""

import asyncio
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from dotenv import load_dotenv
from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.core.security import hash_password
from app.models.admin import AdminUser
from app.models.event import BoothUnit
from app.models.hardware import HardwareProduct, HardwareProductImage


async def seed() -> None:
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")
    admin_email = os.getenv("ADMIN_BOOTSTRAP_EMAIL", "admin@framethefit.in").lower().strip()
    admin_password = os.getenv("ADMIN_BOOTSTRAP_PASSWORD", "").strip()
    if len(admin_password) < 12:
        raise RuntimeError(
            "ADMIN_BOOTSTRAP_PASSWORD must be set (at least 12 characters) before running seed.py"
        )

    async with AsyncSessionLocal() as db:
        existing_admin = (
            await db.execute(select(AdminUser).where(AdminUser.email == admin_email))
        ).scalar_one_or_none()
        if existing_admin is None:
            db.add(
                AdminUser(
                    email=admin_email,
                    full_name="Commercial Administrator",
                    password_hash=hash_password(admin_password),
                    role="super_admin",
                    is_active=True,
                )
            )
            print(f"Created admin user: {admin_email}")

        existing_unit = (
            await db.execute(select(BoothUnit).where(BoothUnit.code == "UNIT-01"))
        ).scalar_one_or_none()
        if existing_unit is None:
            db.add(BoothUnit(name="Main Event Booth", code="UNIT-01", is_active=True))
            print("Created default booth unit: UNIT-01")

        existing_products = (await db.execute(select(HardwareProduct))).scalars().all()
        if not existing_products:
            product = HardwareProduct(
                name="FTF Signature Oval Booth",
                slug="ftf-signature-oval-booth",
                tagline=(
                    "Our flagship vertical-touchscreen photo booth with a sculpted gold-bezel "
                    "frame, top camera bay, rolling stand, and dedicated DNP printer shelf"
                ),
                description=(
                    "Built for weddings, luxury hospitality, and high-volume event agencies across "
                    "India. Features a matte-black oval enclosure framed in a textured gold bezel, "
                    "a portrait touchscreen display, an integrated upper camera bay, and a powder-coated "
                    "rolling stand with a dedicated lower shelf for a dye-sub thermal printer."
                ),
                specifications={
                    "Enclosure": "Oval matte-black face with textured gold bezel",
                    "Stand": "White powder-coated rolling frame with lockable caster wheels",
                    "Display": "Portrait vertical touchscreen interface",
                    "Printer Bay": "Lower shelf sized for DNP dye-sub thermal printer",
                    "Power": "230V AC / 50Hz India Standard",
                },
                configurations=[
                    {
                        "name": "Shell & Rolling Stand",
                        "summary": "Oval gold-bezel enclosure and white rolling stand",
                    },
                    {
                        "name": "Turnkey Studio Kit",
                        "summary": "Enclosure + Camera + Portrait Touchscreen + DNP Thermal Printer",
                    },
                ],
                accessories=[
                    "DNP Dye-Sub Thermal Printer (lower shelf mount)",
                    "Transport Case / Protective Cover",
                ],
                camera_options=["Top-bay DSLR / Mirrorless Camera Mount"],
                printer_options=["DNP Dye-Sub Thermal Printer (4x6 / 2x6 strips)"],
                display_options=["Integrated Portrait Touch Display"],
                software_compatibility=(
                    "Compatible with Frame The Fit Software in the browser: DSLR/mirrorless "
                    "cameras connect via standard webcam-bridge software (direct in-app USB "
                    "tethering is not implemented), and DNP/Citizen printers operate via the "
                    "host OS or browser print dialog (no native in-app printer drivers)."
                ),
                warranty_info="Support and service terms are provided in your formal quotation.",
                customization_info="Custom branding and configuration details quoted on request.",
                is_published=True,
                display_order=1,
                images=[
                    HardwareProductImage(
                        image_url="/images/ftf-signature-booth.jpg",
                        alt_text="FTF Signature Oval Booth with gold bezel, portrait touchscreen, rolling stand, and DNP printer",
                        is_primary=True,
                        display_order=0,
                    )
                ],
            )
            db.add(product)
            print("Seeded FTF Signature Oval Booth.")

        await db.commit()


if __name__ == "__main__":
    asyncio.run(seed())
