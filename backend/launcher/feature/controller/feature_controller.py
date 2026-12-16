from fastapi import APIRouter, File, HTTPException, UploadFile

from ..model.feature_model import UploadedFileResponse
from ..service.feature_service import FeatureService

router = APIRouter(prefix="/feature")
feature_service = FeatureService()

@router.get("")
def feature():
    return {"message": "Feature engineering page"}

@router.post("/upload")
def upload_data_file(file: UploadFile = File(...)) -> UploadedFileResponse:
    try:
        return feature_service.save_data_file(file.filename, file.file)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except OSError as exc:
        raise HTTPException(status_code=500, detail="파일을 저장하지 못했습니다.") from exc
        