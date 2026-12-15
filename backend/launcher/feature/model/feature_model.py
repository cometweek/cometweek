from pydantic import BaseModel


class UploadedFileResponse(BaseModel):
    file_name: str
    size_bytes: int
