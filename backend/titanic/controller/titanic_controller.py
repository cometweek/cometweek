from fastapi import APIRouter

from ..service.titanic_service import TitanicService

router = APIRouter()
titanic_service = TitanicService()


@router.get("/titanic")
async def get_titanic():
    """Return Titanic summary statistics payload with zeroed values."""
    return {"summary_stats": titanic_service.get_summary_stats()}
