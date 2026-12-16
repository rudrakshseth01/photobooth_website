import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class AdminLoginInput(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=200)


class AdminUserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    full_name: str
    role: str
    is_active: bool
    last_login_at: datetime | None


class AdminLoginResponse(BaseModel):
    user: AdminUserOut
    csrf_token: str


class BusinessSettingUpdate(BaseModel):
    value: dict[str, Any]
