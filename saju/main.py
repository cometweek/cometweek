import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv(Path(__file__).resolve().parent / ".env")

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
)


@app.get("/")
@app.get("/health")
def health_check():
    """Return service health status for hosting readiness checks."""
    return {"ok": True}
