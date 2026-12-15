#메인 python
import os
import re
from pathlib import Path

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


@app.get("/")
@app.get("/health")
def health_check():
    """Return service health status for hosting readiness checks."""
    return {"ok": True}

CAPITALS = {
    "한국": "서울",
    "대한민국": "서울",
    "미국": "워싱턴 D.C.",
    "일본": "도쿄",
    "중국": "베이징",
    #딕셔너리(객체, json) 그래서 capitals를 대문자로 씀 -> 딕셔너리로 인식!
}

PLANETS = {
    "수성": "1번째",
    "금성": "2번째",
    "지구": "3번째",
    "화성": "4번째",
    "목성": "5번째",
    "토성": "6번째",
    "천왕성": "7번째",
    "해왕성": "8번째",
}

CURRENCIES = {
    "한국": "원",
    "미국": "달러",
    "일본": "엔",
    "중국": "위안",
    "영국": "파운드",
}

# '한국 수도는 어디야?'와 같은 짧은 질문 형식만 받습니다.
CAPITAL_QUESTION = re.compile(
    r"(한국|대한민국|미국|일본|중국)(?:\s*의|\s*[은는])?"
    r"(?:\s*수도(?:\s*[은는가])?)?"
    r"(?:\s*(?:어디|뭐|무엇)(?:\s*(?:야|예요|인가요|입니까|죠|인지\s*알려\s*줘))?|\s*알려\s*줘)?"
    r"\s*[?!.]*"
)

# '수성은 어디야?'와 같은 짧은 질문 형식만 받습니다.
PLANET_QUESTION = re.compile(
    r"(수성|금성|지구|화성|목성|토성|천왕성|해왕성)(?:\s*[은는가])?\s*"
    r"(?:몇\s*번\s*째(?:\s*행성)?(?:\s*이)?|어디|뭐)?\s*"
    r"(?:야|예요|인가요|입니까|인지\s*알려\s*줘|알려\s*줘)?\s*[?!.]*"
)

CURRENCIES_QUESTION = re.compile(
    r"(한국|미국|일본|중국|영국)(?:\s*의|\s*은|\s*는)"
    r"\s*화폐(?:\s*단위)?(?:\s*[은는가])?\s*"
    r"(?:뭐|무엇)?(?:\s*(?:야|예요|인가요|입니까|인지\s*알려\s*줘))?\s*[?!.]*"
)

QUESTION_RULES = (
    (CURRENCIES_QUESTION, lambda key: f"{CURRENCIES[key]}입니다."),
    (CAPITAL_QUESTION, lambda key: f"{CAPITALS[key]}입니다."),
    (PLANET_QUESTION, lambda key: f"{PLANETS[key]} 행성입니다."),
)


class Question(BaseModel):
    question: str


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