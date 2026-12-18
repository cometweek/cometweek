from typing import Literal

from pydantic import BaseModel, Field, model_validator

StrategyKey = Literal[
    "integer_programming", "proportional", "weighted", "greedy", "equal", "genetic"
]


class MetricWeights(BaseModel):
    """Weight (0~100) the user set on each metric bar."""

    crime_count: int = Field(ge=0, le=100)
    crime_per_10k: int = Field(ge=0, le=100)
    arrest_count: int = Field(ge=0, le=100)
    cctv_count: int = Field(ge=0, le=100)
    population: int = Field(ge=0, le=100)


class AllocationRequest(BaseModel):
    """Simulation session sent when the user clicks 전송."""

    year: int = Field(ge=2000, le=2100)
    target_count: int = Field(gt=0)
    min_per_district: int = Field(ge=0)
    max_per_district: int = Field(ge=0)
    strategy: StrategyKey
    weights: MetricWeights

    @model_validator(mode="after")
    def check_district_range(self) -> "AllocationRequest":
        if self.min_per_district > self.max_per_district:
            raise ValueError("자치구별 최소 대수는 최대 대수보다 클 수 없습니다.")
        return self
