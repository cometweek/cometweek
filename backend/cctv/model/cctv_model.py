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
class CctvModel:
    """One row of cctv_in_seoul.csv with English snake_case fields."""

    district_name: str
    total_count: int
    before_2013_count: int
    count_2014: int
    count_2015: int
    count_2016: int

    @classmethod
    def from_row(cls, row: Mapping) -> "CctvModel":
        """Convert a CSV row (original column names) to a model."""
        return cls(
            district_name=row["기관명"].strip(),
            total_count=int(row["소계"]),
            before_2013_count=int(row["2013년도 이전"]),
            count_2014=int(row["2014년"]),
            count_2015=int(row["2015년"]),
            count_2016=int(row["2016년"]),
        )
