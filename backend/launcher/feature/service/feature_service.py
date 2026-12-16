from io import BytesIO
from itertools import accumulate
from pathlib import Path
from typing import BinaryIO

import pandas as pd

from ..model.feature_model import FilePreview, UploadedFileResponse

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
ACCEPTED_EXTENSIONS = (".csv", ".xlsx", ".xls")
CSV_ENCODINGS = ("utf-8-sig", "cp949")
PREVIEW_ROW_LIMIT = 20
MAX_HEADER_ROWS = 5


class FeatureService:
    def save_data_file(self, file_name: str | None, file_stream: BinaryIO) -> UploadedFileResponse:
        """Validate an uploaded CSV or Excel file, save it, and return a preview of its rows."""
        # 경로 조작(../ 등)을 막기 위해 파일 이름만 사용
        safe_file_name = Path(file_name or "").name
        if not safe_file_name.lower().endswith(ACCEPTED_EXTENSIONS):
            raise ValueError("CSV 또는 Excel(.xlsx, .xls) 파일만 업로드할 수 있습니다.")

        content = file_stream.read()
        # 읽을 수 없는 파일은 저장하지 않도록 미리보기를 먼저 만든다
        preview = self._build_preview(safe_file_name, content)

        DATA_DIR.mkdir(parents=True, exist_ok=True)
        target_path = DATA_DIR / safe_file_name
        target_path.write_bytes(content)

        return UploadedFileResponse(
            file_name=safe_file_name,
            size_bytes=len(content),
            preview=preview,
        )

    def _build_preview(self, file_name: str, content: bytes) -> FilePreview:
        """Read the file as text cells and keep the first PREVIEW_ROW_LIMIT rows."""
        cells = self._read_frame(file_name, content).fillna("").map(str.strip)
        columns, rows = self._split_header(cells.values.tolist())
        return FilePreview(
            row_count=len(rows),
            column_count=len(columns),
            columns=columns,
            rows=rows[:PREVIEW_ROW_LIMIT],
        )

    @classmethod
    def _split_header(cls, cells: list[list[str]]) -> tuple[list[str], list[list[str]]]:
        """Separate title, header, data and footnote rows of a spreadsheet-like table."""
        # 완전히 빈 행과 열을 지운다 (엑셀의 빈 A열, 빈 줄 등)
        cells = [row for row in cells if any(row)]
        filled_columns = [index for index in range(len(cells[0]) if cells else 0)
                          if any(row[index] for row in cells)]
        cells = [[row[index] for index in filled_columns] for row in cells]
        if not cells:
            raise ValueError("파일에 데이터가 없습니다.")

        # 표 위의 제목 줄과 아래의 주석 줄(값이 하나뿐인 행)을 지운다
        if len(filled_columns) > 1:
            while cells and cls._count_filled(cells[0]) <= 1:
                cells.pop(0)
            while cells and cls._count_filled(cells[-1]) <= 1:
                cells.pop()
        if not cells:
            raise ValueError("파일에서 표를 찾을 수 없습니다.")

        # 맨 위부터 숫자가 없는 행, 또는 첫 칸이 첫 행과 같은 행(예: '기간'이 줄마다 반복)을 제목 줄로 본다
        first_label = cells[0][0]
        header_count = 0
        for row in cells:
            is_header = not any(map(cls._is_number, row)) or (first_label and row[0] == first_label)
            if not is_header:
                break
            header_count += 1
        # 데이터 행을 못 찾았거나 제목 줄이 너무 많으면 첫 행만 제목으로 쓴다
        if header_count == len(cells) or not 1 <= header_count <= MAX_HEADER_ROWS:
            header_count = 1
        return cls._merge_header_rows(cells[:header_count]), cells[header_count:]

    @staticmethod
    def _merge_header_rows(header_rows: list[list[str]]) -> list[str]:
        """Join stacked header labels per column, e.g. 인구 / 합계 / 계."""
        # 병합 셀은 첫 칸에만 값이 있으므로, 위쪽 제목 줄은 오른쪽으로 채운다
        filled_rows = []
        for row_index, row in enumerate(header_rows):
            if row_index < len(header_rows) - 1:
                row = list(accumulate(row, lambda previous, value: value or previous))
            filled_rows.append(row)

        columns: list[str] = []
        for column_index in range(len(header_rows[0])):
            parts: list[str] = []
            for row in filled_rows:
                value = row[column_index]
                if value and (not parts or parts[-1] != value):
                    parts.append(value)
            name = " / ".join(parts) or f"열 {column_index + 1}"
            duplicate_count = sum(1 for column in columns if column == name or column.startswith(f"{name} ("))
            columns.append(f"{name} ({duplicate_count + 1})" if duplicate_count else name)
        return columns

    @staticmethod
    def _count_filled(row: list[str]) -> int:
        return sum(1 for value in row if value)

    @staticmethod
    def _is_number(value: str) -> bool:
        try:
            float(value.replace(",", ""))
        except ValueError:
            return False
        return True

    @staticmethod
    def _read_frame(file_name: str, content: bytes) -> pd.DataFrame:
        """CSV: UTF-8 then CP949 (Korean Excel export). Excel: the first sheet only."""
        if file_name.lower().endswith(".csv"):
            for encoding in CSV_ENCODINGS:
                try:
                    return pd.read_csv(BytesIO(content), header=None, dtype=str, encoding=encoding)
                except UnicodeDecodeError:
                    continue
                except (pd.errors.ParserError, pd.errors.EmptyDataError) as error:
                    raise ValueError(f"CSV 파일을 읽을 수 없습니다: {error}") from error
            raise ValueError("CSV 파일의 인코딩을 알 수 없습니다. UTF-8 또는 CP949로 저장해 주세요.")

        try:
            return pd.read_excel(BytesIO(content), sheet_name=0, header=None, dtype=str)
        except ImportError as error:
            raise RuntimeError(
                "서버에 Excel 파일을 읽는 라이브러리가 설치되어 있지 않습니다."
            ) from error
        except Exception as error:
            # 손상된 파일은 엔진에 따라 BadZipFile, ValueError 등 여러 예외로 나타난다
            raise ValueError(f"Excel 파일을 읽을 수 없습니다: {error}") from error
