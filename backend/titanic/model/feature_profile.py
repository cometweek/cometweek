from pydantic import BaseModel


class HandlingOption(BaseModel):
    value: str
    label: str


class FeatureProfile(BaseModel):
    feature_name: str
    label_ko: str
    data_type: str
    scale: str
    missing_count: int
    outlier_count: int | None
    default_used: bool
    default_method: str
    handling_options: list[HandlingOption]
