import re

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from ..model.mail_response import MailResponse
from ..service.mail_service import MailConfigError, MailSendError, MailService

router = APIRouter()

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MAX_ATTACHMENTS = 3
MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024


@router.post("/mail/contact")
async def post_contact(
    reply_email: str = Form(...),
    message: str = Form(...),
    attachments: list[UploadFile] = File(default=[]),
) -> MailResponse:
    reply_email = reply_email.strip()
    message = message.strip()
    if not EMAIL_PATTERN.match(reply_email):
        raise HTTPException(status_code=400, detail="회신받을 이메일 형식이 올바르지 않습니다.")
    if not message:
        raise HTTPException(status_code=400, detail="내용을 입력해 주세요.")
    if len(attachments) > MAX_ATTACHMENTS:
        raise HTTPException(status_code=400, detail=f"첨부파일은 최대 {MAX_ATTACHMENTS}개까지 보낼 수 있습니다.")
    if any((attachment.size or 0) > MAX_ATTACHMENT_BYTES for attachment in attachments):
        raise HTTPException(status_code=400, detail="첨부파일은 하나당 10MB 이하만 보낼 수 있습니다.")

    try:
        return await MailService().send_contact(reply_email, message, attachments)
    except MailConfigError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
    except MailSendError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
