from datetime import timedelta

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.exceptions import UnauthorizedError
from app.core.security import generate_token, hash_token, verify_password
from app.models.admin import AdminSession, AdminUser
from app.repositories import auth_repo
from app.utils.time import utc_now


async def authenticate_admin(
    db: AsyncSession,
    *,
    email: str,
    password: str,
    settings: Settings,
    ip_address: str | None = None,
    user_agent: str | None = None,
) -> tuple[AdminUser, AdminSession, str]:
    user = await auth_repo.get_admin_by_email(db, email)
    if user is None or not user.is_active or not verify_password(password, user.password_hash):
        raise UnauthorizedError("Invalid email or password")

    now = utc_now()
    raw_token = generate_token(32)
    csrf_token = generate_token(24)
    session = await auth_repo.create_admin_session(
        db,
        admin_user_id=user.id,
        token_hash=hash_token(raw_token),
        csrf_token=csrf_token,
        expires_at=now + timedelta(hours=settings.SESSION_TTL_HOURS),
        ip_address=ip_address,
        user_agent=user_agent,
    )
    user.last_login_at = now
    await db.commit()
    await db.refresh(user)
    return user, session, raw_token
