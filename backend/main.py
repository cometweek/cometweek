#메인 python
import os
import re
from pathlib import Path
import resend
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import ClientOptions, create_client
from supabase_auth.errors import AuthError

try:
    from titanic.controller.titanic_controller import router as titanic_router
except ImportError:
    from backend.titanic.controller.titanic_controller import router as titanic_router

try:
    from launcher.feature.controller.feature_controller import router as feature_router
except ImportError:
    from backend.launcher.feature.controller.feature_controller import router as feature_router

try:
    from seoul.controller.map_controller import router as map_router
except ImportError:
    from backend.seoul.controller.map_controller import router as map_router

try:
    from seoul.controller.seoul_controller import router as seoul_router
except ImportError:
    from backend.seoul.controller.seoul_controller import router as seoul_router

try:
    from mail.controller.mail_controller import router as mail_router
except ImportError:
    from backend.mail.controller.mail_controller import router as mail_router

try:
    from mail.model.mail_response import MailResponse
    from mail.service.mail_service import MailConfigError, MailSendError, MailService
except ImportError:
    from backend.mail.model.mail_response import MailResponse
    from backend.mail.service.mail_service import MailConfigError, MailSendError, MailService

try:
    from launcher.office.controller.office_controller import router as office_router
except ImportError:
    from backend.launcher.office.controller.office_controller import router as office_router

load_dotenv(Path(__file__).resolve().parent / ".env")

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")

DEFAULT_ALLOWED_ORIGINS = [
    "https://cometweek.com",
    "https://www.cometweek.com",
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://localhost:3000",
]


def _get_allowed_origins() -> list[str]:
    """Combine default local/production origins with comma-separated CORS_ORIGINS."""
    raw_extra = os.environ.get("CORS_ORIGINS", "")
    extra_origins = [
        origin.strip().rstrip("/")
        for origin in raw_extra.split(",")
        if origin.strip()
    ]
    return list(dict.fromkeys([*DEFAULT_ALLOWED_ORIGINS, *extra_origins]))


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
    #리스트(배열, array)
)
app.include_router(titanic_router)
app.include_router(feature_router)
app.include_router(map_router)
app.include_router(seoul_router)
app.include_router(mail_router)
app.include_router(office_router)


@app.get("/")
@app.get("/health")
def health_check():
    """Return service health status for hosting readiness checks."""
    return {"ok": True}


class LoginRequest(BaseModel):
    email: str
    password: str


def _create_supabase_auth_client():
    """Create a stateless Supabase client per auth request."""
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(
            status_code=500,
            detail="Supabase 환경 변수가 설정되지 않았습니다.",
        )
    return create_client(
        SUPABASE_URL,
        SUPABASE_KEY,
        options=ClientOptions(auto_refresh_token=False, persist_session=False),
    )


@app.post("/login")
def login(data: LoginRequest):
    """Verify email and password against Supabase Auth before granting login."""
    email = data.email.strip()
    if not email or not data.password:
        raise HTTPException(
            status_code=400, detail="이메일과 비밀번호를 입력해 주세요."
        )

    # 프론트에서 넘어온 이메일과 진입시간을 작성하는 로그

    print(f"Attempting login for email: {email}")

    client = _create_supabase_auth_client()
    try:
        auth_response = client.auth.sign_in_with_password(
            {"email": email, "password": data.password}
        )
    except AuthError as exc:
        if getattr(exc, "code", None) == "email_not_confirmed":
            raise HTTPException(
                status_code=403,
                detail="이메일 인증이 완료되지 않은 계정입니다.",
            ) from exc
        raise HTTPException(
            status_code=401,
            detail="아이디 또는 비밀번호가 올바르지 않습니다.",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="슈파베이스 인증 서버에 연결할 수 없습니다.",
        ) from exc

    if not auth_response.user or not auth_response.session:
        raise HTTPException(
            status_code=401,
            detail="슈파베이스 인증 승인을 받지 못했습니다.",
        )

    return {
        "ok": True,
        "user": {
            "id": auth_response.user.id,
            "email": auth_response.user.email,
        },
        "access_token": auth_response.session.access_token,
    }


@app.post("/chat")
def chat(data: Question):
    question = data.question.strip()
    for pattern, format_answer in QUESTION_RULES:
        match = pattern.fullmatch(question)
        if match:
            return {"answer": format_answer(match.group(1))}

    return {"answer": "해당 정보가 없습니다."}


resend.api_key = os.getenv("RESEND_API_KEY")

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class SendEmailRequest(BaseModel):
    to: str
    subject: str
    content: str


@app.post("/send-email")
def send_email(data: SendEmailRequest) -> MailResponse:
    """메일 관리 화면에서 작성한 메일을 Resend로 발송한다."""
    to = data.to.strip()
    subject = data.subject.strip()
    content = data.content.strip()
    if not EMAIL_PATTERN.match(to):
        raise HTTPException(status_code=400, detail="받는 사람 이메일 형식이 올바르지 않습니다.")
    if not subject or not content:
        raise HTTPException(status_code=400, detail="제목과 내용을 입력해 주세요.")

    try:
        return MailService().send_email(to, subject, content)
    except MailConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except MailSendError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
