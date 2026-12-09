from fastapi import APIRouter

from ..service.titanic_service import TitanicService

router = APIRouter()
titanic_service = TitanicService()


@router.get("/titanic")
async def get_titanic_summary():
    """Return Titanic summary dictionary computed by TitanicService."""
    return titanic_service.get_titanic_summary()


if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8000)
