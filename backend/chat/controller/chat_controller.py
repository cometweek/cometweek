from fastapi import APIRouter, HTTPException

from ..service.chat_service import ChatDataError, ChatService

router = APIRouter()
chat_service = ChatService()


@router.get("/chat")
def get_chat() -> dict[str, int | float]:
    try:
        return chat_service.get_chat_summary()
    except ChatDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8000)
