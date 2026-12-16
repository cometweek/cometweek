from typing import Literal

from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    gender: Literal["male", "female"]
    age: float = Field(ge=0, le=120)
    pclass: Literal[1, 2, 3]


class PredictResponse(BaseModel):
    survived: bool
    model_name: str
