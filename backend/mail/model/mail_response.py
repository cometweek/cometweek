from pydantic import BaseModel


class MailResponse(BaseModel):
    message_id: str  # Resend가 발급한 메일 ID
