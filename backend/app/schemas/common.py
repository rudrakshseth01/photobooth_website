from pydantic import BaseModel, Field


class MessageResponse(BaseModel):
    message: str


class SiteConfigResponse(BaseModel):
    brand_name: str
    brand_tagline: str
    contact_email: str
    contact_phone: str
    business_location: str
    timezone: str


class PaginatedMeta(BaseModel):
    total: int
    page: int = Field(ge=1)
    page_size: int = Field(ge=1)
    total_pages: int = Field(ge=0)
