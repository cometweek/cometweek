from pydantic import BaseModel


class WeightShare(BaseModel):
    key: str
    label: str
    weight: int
    share: float


class DistrictAllocation(BaseModel):
    """One district's optimal allocation (rates are percentages)."""

    rank: int
    district_name: str
    existing_cctv: int
    new_cctv: int
    total_cctv: int
    current_arrest_rate: float
    expected_arrest_rate: float
    fill_color: str  # 신규 배분 5단계 지도 색
    ratio: float  # 최다 배분 구 대비 비율 (0~1)


class AllocationResult(BaseModel):
    """The session as the backend understood it, plus the optimal allocation."""

    year: int
    target_count: int
    min_per_district: int
    max_per_district: int
    strategy: str
    strategy_label: str
    weight_shares: list[WeightShare]
    current_arrest_rate: float
    expected_arrest_rate: float
    expected_additional_arrests: int
    allocations: list[DistrictAllocation]
    model_note: str
