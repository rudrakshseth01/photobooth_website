import uuid
from datetime import datetime

from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.admin import AdminSession, AdminUser


async def get_admin_by_email(db: AsyncSession, email: str) -> AdminUser | None:
    stmt = select(AdminUser).where(AdminUser.email == email.lower().strip())
    return (await db.execute(stmt)).scalar_one_or_none()


async def create_admin_session(
    db: AsyncSession,
    *,
    admin_user_id: uuid.UUID,
    token_hash: str,
    csrf_token: str,
    expires_at: datetime,
    ip_address: str | None = None,
    user_agent: str | None = None,
) -> AdminSession:
    session = AdminSession(
        admin_user_id=admin_user_id,
        token_hash=token_hash,
        csrf_token=csrf_token,
        expires_at=expires_at,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(session)
    await db.flush()
    return session


async def get_active_session_by_token_hash(
    db: AsyncSession, token_hash: str, now: datetime
) -> AdminSession | None:
    stmt = (
        select(AdminSession)
        .options(selectinload(AdminSession.admin_user))
        .where(
            and_(
                AdminSession.token_hash == token_hash,
                AdminSession.revoked_at.is_(None),
                AdminSession.expires_at > now,
            )
        )
    )
    return (await db.execute(stmt)).scalar_one_or_none()


async def revoke_session(db: AsyncSession, session: AdminSession, now: datetime) -> None:
    session.revoked_at = now
    await db.flush()
