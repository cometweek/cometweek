from dataclasses import dataclass
from typing import Mapping


def _is_missing(value) -> bool:
    """Detect missing CSV values: None, blank strings, and NaN."""
    if value is None:
        return True
    if isinstance(value, str):
        return not value.strip()
    return value != value  # NaN is the only value not equal to itself


@dataclass
class ChatModel:
    """One row of chat.csv with English snake_case fields."""

    # TODO: 원본 열에 맞춰 필드를 선언한다 (예: name: str)

    @classmethod
    def from_row(cls, row: Mapping) -> "ChatModel":
        """Convert a CSV row (original column names) to a model."""
        return cls(
            # TODO: 원본 열을 필드로 변환한다 (예: name=row["원본 열 이름"].strip(),)
        )
