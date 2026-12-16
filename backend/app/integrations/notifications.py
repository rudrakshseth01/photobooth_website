from email.message import EmailMessage

import aiosmtplib
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.logging import get_logger
from app.models.enquiry import Enquiry
from app.models.operations import NotificationLog

logger = get_logger(__name__)


class NotificationService:
    """Provider-independent notification service (Email now, WhatsApp-ready)."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    async def _send_email(self, recipient: str, subject: str, body: str) -> tuple[str, str | None]:
        if not self.settings.NOTIFICATIONS_ENABLED or not self.settings.SMTP_HOST:
            return "skipped", "Notifications disabled or SMTP_HOST not configured"

        message = EmailMessage()
        message["From"] = self.settings.SMTP_FROM_EMAIL
        message["To"] = recipient
        message["Subject"] = subject
        message.set_content(body)

        try:
            await aiosmtplib.send(
                message,
                hostname=self.settings.SMTP_HOST,
                port=self.settings.SMTP_PORT,
                username=self.settings.SMTP_USER or None,
                password=self.settings.SMTP_PASSWORD or None,
                start_tls=self.settings.SMTP_PORT == 587,
                timeout=10,
            )
            return "sent", None
        except Exception as exc:
            logger.exception("Failed to send email notification to %s", recipient)
            return "failed", str(exc)

    async def notify_enquiry_submitted(self, db: AsyncSession, enquiry: Enquiry) -> None:
        """Send customer acknowledgement and admin alert; never fail the enquiry."""
        customer_subject = (
            f"[{self.settings.BRAND_NAME}] Enquiry Received ({enquiry.reference_number})"
        )
        customer_body = (
            f"Dear {enquiry.full_name},\n\n"
            f"Thank you for contacting {self.settings.BRAND_NAME}.\n"
            f"We have received your {enquiry.category} enquiry.\n"
            f"Reference Number: {enquiry.reference_number}\n\n"
            "Our commercial team will review your requirements and respond shortly.\n"
            "Note: Submitting an enquiry does not reserve an event date or create an order.\n\n"
            f"Regards,\n{self.settings.BRAND_NAME}\n"
        )
        cust_status, cust_err = await self._send_email(
            enquiry.email, customer_subject, customer_body
        )
        db.add(
            NotificationLog(
                enquiry_id=enquiry.id,
                channel="email",
                recipient=enquiry.email,
                subject=customer_subject,
                status=cust_status,
                error_message=cust_err,
            )
        )

        if self.settings.ADMIN_NOTIFICATION_EMAIL:
            admin_subject = (
                f"New {enquiry.category.title()} Enquiry: {enquiry.reference_number} "
                f"({enquiry.full_name})"
            )
            admin_body = (
                f"Reference: {enquiry.reference_number}\n"
                f"Category: {enquiry.category}\n"
                f"Name: {enquiry.full_name}\n"
                f"Email: {enquiry.email}\n"
                f"Phone: {enquiry.phone}\n"
            )
            adm_status, adm_err = await self._send_email(
                self.settings.ADMIN_NOTIFICATION_EMAIL, admin_subject, admin_body
            )
            db.add(
                NotificationLog(
                    enquiry_id=enquiry.id,
                    channel="email",
                    recipient=self.settings.ADMIN_NOTIFICATION_EMAIL,
                    subject=admin_subject,
                    status=adm_status,
                    error_message=adm_err,
                )
            )
        await db.flush()
