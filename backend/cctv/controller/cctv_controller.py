from fastapi import APIRouter, HTTPException

from ..service.cctv_service import CctvDataError, CctvService

router = APIRouter()
cctv_service = CctvService()


@router.get("/cctv")
def get_cctv() -> dict[str, int | float]:
    try:
        return cctv_service.get_cctv_summary()
    except CctvDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8000)
