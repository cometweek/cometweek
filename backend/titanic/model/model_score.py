from pydantic import BaseModel


class ModelScore(BaseModel):
    rank: int
    model_name: str
    accuracy: float
