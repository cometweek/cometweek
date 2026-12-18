from fastapi import APIRouter

from ..model.office_response import OfficeResponse
from ..service.office_service import OfficeService

router = APIRouter(prefix="/admin")
office_service = OfficeService()


@router.get("/agents")
def get_agents() -> OfficeResponse:
    return office_service.get_office()
