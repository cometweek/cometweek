#메인 python
import re

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
    #리스트(배열, array)
)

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
    r"(한국|대한민국|미국|일본|중국)(?:\s*의|은|는)(?:\s*수도|)"
    r"(?:\s*[은는가])?\s*(?:\s*어디|뭐)(?:\s*야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:인지|야|예요|죠)?(|알려\s*줘)?\s*[?!.]*"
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


class Question(BaseModel):
    question: str


@app.post("/chat")
def chat(data: Question):
    currency_match = CURRENCIES_QUESTION.fullmatch(data.question.strip())
    if currency_match:
        country = currency_match.group(1)
        return {"answer": f"{CURRENCIES[country]}입니다."}

    return {"answer": "해당 정보가 없습니다."}