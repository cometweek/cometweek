import shutil
from pathlib import Path
from typing import BinaryIO

from ..model.feature_model import UploadedFileResponse

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
ACCEPTED_EXTENSIONS = (".csv", ".xlsx", ".xls")


class FeatureService:
    def save_data_file(self, file_name: str | None, file_stream: BinaryIO) -> UploadedFileResponse:
        """Save an uploaded CSV or Excel file into the feature data directory."""
        # 경로 조작(../ 등)을 막기 위해 파일 이름만 사용
        safe_file_name = Path(file_name or "").name
        if not safe_file_name.lower().endswith(ACCEPTED_EXTENSIONS):
            raise ValueError("CSV 또는 Excel(.xlsx, .xls) 파일만 업로드할 수 있습니다.")

        DATA_DIR.mkdir(parents=True, exist_ok=True)
        target_path = DATA_DIR / safe_file_name
        with target_path.open("wb") as target_file:
            shutil.copyfileobj(file_stream, target_file)

        return UploadedFileResponse(
            file_name=safe_file_name,
            size_bytes=target_path.stat().st_size,
        )
