from pydantic import BaseModel


class ChartTab(BaseModel):
    key: str
    label: str
    description: str
    image_path: str
    width: int
    height: int


class ArrestOutlier(BaseModel):
    """The cell with the highest arrest rate (e.g. 종로구 강간·강제추행)."""

    district: str
    crime_type: str
    occurrence_count: int
    arrest_count: int
    arrest_rate: float


class DistrictComparisonResponse(BaseModel):
    base_year: int
    scatter_tabs: list[ChartTab]
    heatmap_tabs: list[ChartTab]
    arrest_outlier: ArrestOutlier
