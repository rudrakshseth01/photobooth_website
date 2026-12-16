from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response

from app.core.config import Settings, get_settings
from app.core.database import DbSession
from app.core.exceptions import TooManyRequestsError
from app.core.security import admin_login_limiter
from app.dependencies.auth import CurrentAdminDep, CurrentSessionDep
from app.repositories import auth_repo
from app.schemas.auth import AdminLoginInput, AdminLoginResponse, AdminUserOut
from app.schemas.common import MessageResponse
from app.services import auth_service
from app.utils.time import utc_now

router = APIRouter(prefix="/admin/auth", tags=["Admin Auth"])


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


@router.post("/login")
async def admin_login(
    request: Request,
    response: Response,
    payload: AdminLoginInput,
    db: DbSession,
    settings: Annotated[Settings, Depends(get_settings)],
) -> AdminLoginResponse:
    if not admin_login_limiter.allow(f"login:{_client_key(request)}"):
        raise TooManyRequestsError()

    user, session, raw_token = await auth_service.authenticate_admin(
        db,
        email=payload.email,
        password=payload.password,
        settings=settings,
        ip_address=_client_key(request),
        user_agent=request.headers.get("User-Agent"),
    )
    max_age = settings.SESSION_TTL_HOURS * 3600
    response.set_cookie(
        key=settings.SESSION_COOKIE_NAME,
        value=raw_token,
        httponly=True,
        samesite=settings.COOKIE_SAMESITE,
        secure=settings.COOKIE_SECURE,
        max_age=max_age,
        path="/",
    )
    response.set_cookie(
        key=settings.CSRF_COOKIE_NAME,
        value=session.csrf_token,
        httponly=False,
        samesite=settings.COOKIE_SAMESITE,
        secure=settings.COOKIE_SECURE,
        max_age=max_age,
        path="/",
    )
    return AdminLoginResponse(
        user=AdminUserOut.model_validate(user),
        csrf_token=session.csrf_token,
    )


@router.post("/logout")
async def admin_logout(
    response: Response,
    db: DbSession,
    session: CurrentSessionDep,
    settings: Annotated[Settings, Depends(get_settings)],
) -> MessageResponse:
    await auth_repo.revoke_session(db, session, utc_now())
    await db.commit()
    response.delete_cookie(settings.SESSION_COOKIE_NAME, path="/")
    response.delete_cookie(settings.CSRF_COOKIE_NAME, path="/")
    return MessageResponse(message="Logged out successfully")


@router.get("/me")
async def get_admin_me(current_admin: CurrentAdminDep) -> AdminUserOut:
    return AdminUserOut.model_validate(current_admin)
