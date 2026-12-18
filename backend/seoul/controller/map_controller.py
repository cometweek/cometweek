from fastapi import APIRouter, HTTPException

from ..model.district_map_response import DistrictMapResponse
from ..service.map_service import MapDataError, MapService

router = APIRouter()
map_service = MapService()


@router.get("/seoul/district-map")
def get_district_map() -> DistrictMapResponse:
    try:
        return map_service.get_district_map()
    except MapDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
