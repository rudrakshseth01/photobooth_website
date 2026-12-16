from fastapi import APIRouter

from app.api.v1.endpoints import (
    admin_auth,
    admin_events,
    admin_hardware,
    admin_operations,
    public,
)

api_router = APIRouter()
api_router.include_router(public.router)
api_router.include_router(admin_auth.router)
api_router.include_router(admin_operations.router)
api_router.include_router(admin_events.router)
api_router.include_router(admin_hardware.router)
