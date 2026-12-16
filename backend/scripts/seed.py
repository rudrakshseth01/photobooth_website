"""Idempotent seed script for initial admin user, booth unit, and sample hardware catalogue."""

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
            products = [
                HardwareProduct(
                    name="FTF Noir Pro Tower",
                    slug="ftf-noir-pro-tower",
                    tagline="Flagship anodized-aluminium DSLR studio kiosk for high-volume weddings & corporate activations",
                    description=(
                        "Engineered for commercial event operators and luxury venues across India. "
                        "Features a tool-free modular column, integrated studio flash mount, and concealed "
                        "thermal printer bay. Technical dimensions and exact hardware pairings are "
                        "configured per order."
                    ),
                    specifications={
                        "Enclosure": "CNC Anodized Aluminium (Placeholder — confirm final gauge)",
                        "Dimensions": "Approx. 165cm x 48cm x 42cm (Pending final spec sheet)",
                        "Power": "230V AC / 50Hz India Standard",
                        "Setup Time": "Under 12 minutes (single operator)",
                    },
                    configurations=[
                        {"name": "Shell Only", "summary": "Enclosure, flight case, and internal mounting"},
                        {"name": "Turnkey Studio Kit", "summary": "Enclosure + Camera Bay + Display + Thermal Printer"},
                    ],
                    accessories=["Padded Road Flight Case", "Diffused Ring / Strobe Modifier", "Backdrop Frame Kit"],
                    camera_options=["DSLR / Mirrorless Bay (Canon / Sony compatible)"],
                    printer_options=["Dye-Sub Thermal Printer Bay (4x6 / 2x6 strips)"],
                    display_options=["15.6-inch Capacitive Touch Display", "21.5-inch Vertical Touch Display"],
                    software_compatibility="Pre-configured for our Photo Booth SaaS platform; supports standard Windows/iPadOS workflows.",
                    warranty_info="Manufacturer support & service terms provided in formal quotation.",
                    customization_info="Custom powder-coat finishes and laser-etched studio branding available on request.",
                    is_published=True,
                    display_order=1,
                    images=[
                        HardwareProductImage(
                            image_url="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80",
                            alt_text="FTF Noir Pro Tower studio camera & lighting rig",
                            is_primary=True,
                            display_order=0,
                        )
                    ],
                ),
                HardwareProduct(
                    name="FTF Compact Roamer",
                    slug="ftf-compact-roamer",
                    tagline="Lightweight portable booth built for destination weddings and fast venue turnarounds",
                    description=(
                        "Designed for solo attendants and multi-city event teams needing airline-friendly "
                        "portability without sacrificing studio lighting consistency."
                    ),
                    specifications={
                        "Enclosure": "Lightweight Powder-Coated Alloy",
                        "Dimensions": "Compact collapsible column (Pending final spec sheet)",
                        "Power": "230V AC / 50Hz or optional battery pack",
                        "Transport": "Fits standard sedan boot / cabin flight case",
                    },
                    configurations=[
                        {"name": "Portable Base", "summary": "Head unit + telescopic stand + carry case"},
                        {"name": "Event-Ready Bundle", "summary": "Head unit + lighting + wireless print station"},
                    ],
                    accessories=["Soft Padded Carry Case", "Wireless Print Stand", "Battery Pack Mount"],
                    camera_options=["Mirrorless / iPad Pro Optical Mount"],
                    printer_options=["External Wireless Dye-Sub Print Station"],
                    display_options=["13-inch / 15.6-inch Touch Display"],
                    software_compatibility="Compatible with our Photo Booth SaaS platform including offline-first capture.",
                    warranty_info="Manufacturer support & service terms provided in formal quotation.",
                    customization_info="Custom vinyl wrap and studio faceplate options available.",
                    is_published=True,
                    display_order=2,
                    images=[
                        HardwareProductImage(
                            image_url="https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?auto=format&fit=crop&w=1200&q=80",
                            alt_text="FTF Compact Roamer portable studio setup",
                            is_primary=True,
                            display_order=0,
                        )
                    ],
                ),
                HardwareProduct(
                    name="FTF Mirror Reflection",
                    slug="ftf-mirror-reflection",
                    tagline="Full-length interactive glass mirror booth for luxury hospitality and red-carpet galas",
                    description=(
                        "A statement full-length interactive mirror enclosure with tempered two-way glass, "
                        "concealed optics, and warm ambient perimeter lighting."
                    ),
                    specifications={
                        "Enclosure": "Tempered Two-Way Mirror + Steel & Timber Frame",
                        "Dimensions": "Full-length portrait frame (Pending final spec sheet)",
                        "Power": "230V AC / 50Hz India Standard",
                        "Glass": "Anti-glare toughened two-way optical glass",
                    },
                    configurations=[
                        {"name": "Classic Black Frame", "summary": "Matte obsidian frame with gold trim"},
                        {"name": "Bespoke Brass Trim", "summary": "Brushed champagne-brass architectural bezel"},
                    ],
                    accessories=["Rolling Flight Crate", "Red Carpet Stanchion Set", "External Printer Pedestal"],
                    camera_options=["Concealed DSLR / Mirrorless Optical Bay"],
                    printer_options=["Pedestal Dye-Sub Thermal Printer"],
                    display_options=["43-inch Multi-Touch Optical Mirror"],
                    software_compatibility="Full touch-workflow support with our Photo Booth SaaS platform.",
                    warranty_info="Manufacturer support & service terms provided in formal quotation.",
                    customization_info="Frame finish and welcome screen animations tailored per brand.",
                    is_published=True,
                    display_order=3,
                    images=[
                        HardwareProductImage(
                            image_url="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
                            alt_text="FTF Mirror Reflection luxury gala photo booth",
                            is_primary=True,
                            display_order=0,
                        )
                    ],
                ),
            ]
            db.add_all(products)
            print("Seeded 3 sample hardware products.")

        await db.commit()


if __name__ == "__main__":
    asyncio.run(seed())
