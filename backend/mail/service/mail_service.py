import base64
import os

import resend
from fastapi import UploadFile

from ..model.mail_response import MailResponse

RECIPIENT_EMAIL = "well@cometweek.com"
DEFAULT_FROM_EMAIL = "ComeTweek <onboarding@resend.dev>"


class MailConfigError(Exception):
    """필수 환경변수가 없을 때."""


class MailSendError(Exception):
    """Resend가 발송을 거절했을 때."""


class MailService:

    def __init__(self):
        self.api_key = os.environ.get("RESEND_API_KEY", "").strip()
        self.from_email = os.environ.get("RESEND_FROM_EMAIL", "").strip() or DEFAULT_FROM_EMAIL

    async def send_contact(
        self, reply_email: str, message: str, attachments: list[UploadFile]
    ) -> MailResponse:
        if not self.api_key:
            raise MailConfigError("RESEND_API_KEY 환경변수가 설정되지 않았습니다.")

        files = [
            {
                "filename": attachment.filename or "attachment",
                "content": base64.b64encode(await attachment.read()).decode("ascii"),
            }
            for attachment in attachments
        ]
        params = {
            "from": self.from_email,
            "to": [RECIPIENT_EMAIL],
            "reply_to": reply_email,
            "subject": f"[ComeTweek 문의] {reply_email}",
            "text": f"회신받을 이메일: {reply_email}\n\n{message}",
        }
        if files:
            params["attachments"] = files
        return self._send(params)

    def send_email(self, to: str, subject: str, content: str) -> MailResponse:
        """메일 관리 화면에서 작성한 메일을 받는 사람에게 보낸다."""
        if not self.api_key:
            raise MailConfigError("RESEND_API_KEY 환경변수가 설정되지 않았습니다.")
        return self._send(
            {
                "from": self.from_email,
                "to": [to],
                "subject": subject,
                "text": content,
            }
        )

    def _send(self, params: dict) -> MailResponse:
        resend.api_key = self.api_key
        try:
            sent = resend.Emails.send(params)
        except resend.exceptions.ResendError as error:
            raise MailSendError(f"메일 발송에 실패했습니다: {error}") from error
        return MailResponse(message_id=sent["id"])
