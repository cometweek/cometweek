from fastapi import APIRouter

from ..service.titanic_service import TitanicService

router = APIRouter()
titanic_service = TitanicService()


@router.get("/titanic")
def get_titanic() -> dict[str, int | float]:
    return TitanicService().extract_train_data()

@router.get("/titanic/train")
def get_train_passengers():
    return None

@router.get("/titanic/test")
def get_test_passengers():
    return None

@router.get("/titanic/survivors")
def get_survivors():
    return None

if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8000)
