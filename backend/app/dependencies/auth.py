from typing import Annotated

from fastapi import Depends, Request

from app.core.config import Settings, get_settings
from app.core.database import DbSession
from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import hash_token
from app.models.admin import AdminSession, AdminUser
from app.repositories import auth_repo
from app.utils.time import utc_now


async def get_current_admin_session(
    request: Request,
    db: DbSession,
    settings: Annotated[Settings, Depends(get_settings)],
) -> AdminSession:
    raw_token = request.cookies.get(settings.SESSION_COOKIE_NAME)
    if not raw_token:
        raise UnauthorizedError("Admin session cookie missing")

    session = await auth_repo.get_active_session_by_token_hash(
        db, hash_token(raw_token), utc_now()
    )
    if session is None or not session.admin_user.is_active:
        raise UnauthorizedError("Invalid or expired admin session")

    # CSRF check on state-changing admin requests
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        header_csrf = request.headers.get("X-CSRF-Token")
        cookie_csrf = request.cookies.get(settings.CSRF_COOKIE_NAME)
        if (
            not header_csrf
            or not cookie_csrf
            or header_csrf != session.csrf_token
            or cookie_csrf != session.csrf_token
        ):
            raise ForbiddenError("Invalid CSRF token")

    return session


async def get_current_admin_user(
    session: Annotated[AdminSession, Depends(get_current_admin_session)],
) -> AdminUser:
    return session.admin_user


CurrentAdminDep = Annotated[AdminUser, Depends(get_current_admin_user)]
CurrentSessionDep = Annotated[AdminSession, Depends(get_current_admin_session)]
