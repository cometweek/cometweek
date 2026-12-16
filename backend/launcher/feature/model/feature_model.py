from pydantic import BaseModel


class FilePreview(BaseModel):
    row_count: int
    column_count: int
    columns: list[str]
    rows: list[list[str]]


class UploadedFileResponse(BaseModel):
    file_name: str
    size_bytes: int
    preview: FilePreview
