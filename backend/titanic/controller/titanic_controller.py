from fastapi import APIRouter, HTTPException

from ..model.feature_profile import FeatureProfile
from ..model.model_score import ModelScore
from ..model.predict_model import PredictRequest, PredictResponse
from ..service.extract_service import ExtractService, TitanicDataError
from ..service.predict_service import PredictService
from ..service.titanic_service import TitanicService

router = APIRouter()
extract_service = ExtractService()
predict_service = PredictService()


@router.get("/titanic")
def get_titanic() -> dict[str, int | float]:
    try:
        return extract_service.get_titanic_summary()
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

@router.get("/titanic/features")
def get_feature_profiles() -> list[FeatureProfile]:
    try:
        return extract_service.get_feature_profiles()
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

@router.get("/titanic/derived-features")
def get_derived_feature_profiles() -> list[FeatureProfile]:
    try:
        return extract_service.get_derived_feature_profiles()
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

@router.get("/titanic/model-scores")
def get_model_scores() -> list[ModelScore]:
    try:
        return TitanicService().get_model_scores()
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

@router.post("/titanic/predict")
def predict(request: PredictRequest) -> PredictResponse:
    try:
        return predict_service.predict(request)
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

@router.get("/titanic/train")
def get_train_passengers():
    return None

@router.get("/titanic/test")
def get_test_passengers():
    return None

@router.get("/titanic/survivors")
def get_survivors():
    return None

if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8000)
