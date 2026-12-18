from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from ..model.allocation_request import AllocationRequest
from ..model.allocation_result import AllocationResult
from ..model.district_comparison_response import DistrictComparisonResponse
from ..service.district_comparison_service import ComparisonDataError, DistrictComparisonService
from ..service.seoul_service import AllocationDataError, SeoulService, SessionError

router = APIRouter()
district_comparison_service = DistrictComparisonService()


@router.post("/seoul/simulation")
def post_simulation(request: AllocationRequest) -> AllocationResult:
    seoul_service = SeoulService()
    try:
        seoul_service.load_session(request)
        return seoul_service.build_result()
    except SessionError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except AllocationDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.get("/seoul/district-comparison")
def get_district_comparison() -> DistrictComparisonResponse:
    try:
        return district_comparison_service.get_comparison()
    except ComparisonDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.get("/seoul/district-comparison/charts/{chart_key}.png")
def get_district_comparison_chart(chart_key: str) -> Response:
    try:
        png = district_comparison_service.get_chart_png(chart_key)
    except ComparisonDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
    except KeyError as error:
        raise HTTPException(status_code=404, detail=f"{chart_key} 그래프가 없습니다.") from error
    return Response(content=png, media_type="image/png")
