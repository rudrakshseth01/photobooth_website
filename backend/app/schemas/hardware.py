import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class HardwareImageInput(BaseModel):
    image_url: str = Field(min_length=1, max_length=1024)
    alt_text: str = Field(min_length=1, max_length=255)
    is_primary: bool = False
    display_order: int = 0


class HardwareImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    image_url: str
    alt_text: str
    is_primary: bool
    display_order: int


class HardwareProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    slug: str
    tagline: str | None
    description: str
    specifications: dict[str, Any]
    configurations: list[dict[str, Any]]
    accessories: list[str]
    camera_options: list[str]
    printer_options: list[str]
    display_options: list[str]
    software_compatibility: str | None
    warranty_info: str | None
    customization_info: str | None
    is_published: bool
    display_order: int
    images: list[HardwareImageOut]
    created_at: datetime
    updated_at: datetime


class HardwareProductCreate(BaseModel):
    name: str = Field(min_length=2, max_length=180)
    slug: str = Field(min_length=2, max_length=180, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    tagline: str | None = Field(default=None, max_length=255)
    description: str = Field(min_length=10)
    specifications: dict[str, Any] = Field(default_factory=dict)
    configurations: list[dict[str, Any]] = Field(default_factory=list)
    accessories: list[str] = Field(default_factory=list)
    camera_options: list[str] = Field(default_factory=list)
    printer_options: list[str] = Field(default_factory=list)
    display_options: list[str] = Field(default_factory=list)
    software_compatibility: str | None = None
    warranty_info: str | None = None
    customization_info: str | None = None
    is_published: bool = False
    display_order: int = 0
    images: list[HardwareImageInput] = Field(default_factory=list)


class HardwareProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=180)
    slug: str | None = Field(
        default=None, min_length=2, max_length=180, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$"
    )
    tagline: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, min_length=10)
    specifications: dict[str, Any] | None = None
    configurations: list[dict[str, Any]] | None = None
    accessories: list[str] | None = None
    camera_options: list[str] | None = None
    printer_options: list[str] | None = None
    display_options: list[str] | None = None
    software_compatibility: str | None = None
    warranty_info: str | None = None
    customization_info: str | None = None
    is_published: bool | None = None
    display_order: int | None = None
    images: list[HardwareImageInput] | None = None
