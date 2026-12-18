from pydantic import BaseModel


class MapMetric(BaseModel):
    key: str
    label: str


class DistrictMetricValue(BaseModel):
    key: str
    value_text: str
    ratio: float  # 25개 구 중 최댓값 대비 비율 (0~1)


class DistrictFeature(BaseModel):
    district_name: str
    coordinates: list[list[list[float]]]
    police_location: list[float]
    fill_colors: dict[str, str]
    metric_values: list[DistrictMetricValue]


class DistrictMapResponse(BaseModel):
    source_note: str
    legend_colors: list[str]
    metrics: list[MapMetric]
    districts: list[DistrictFeature]
