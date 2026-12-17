from dataclasses import dataclass

import pandas as pd

YEAR_COLUMN = "기준년"
DISTRICT_COLUMN = "시군구"
OCCURRENCE_COLUMN = "발생(건)"
ARREST_COLUMN = "검거(건)"
TARGET_YEAR = "2021"


def _to_count(column: pd.Series) -> pd.Series:
    """Empty cells (e.g. 2020 도봉구 살인) count as 0."""
    text = column.astype(str).str.strip().str.replace(",", "")
    return pd.to_numeric(text.replace({"": None, "nan": None}), errors="raise").fillna(0).astype(int)


@dataclass
class CrimeModel:
    """2021 totals for one Seoul district: crimes (발생 합계, 범죄) and arrests (검거 합계, 검거)."""

    district: str
    crime_count: int
    arrest_count: int

    @classmethod
    def from_frame(cls, frame: pd.DataFrame) -> list["CrimeModel"]:
        """Sum the 2021 rows of crime.csv (기준년, 시군구, 범죄별, 발생(건), 검거(건)) per district.

        Read the file with pd.read_csv(path, encoding="utf-8-sig"): it starts with a BOM.
        """
        # 2021년 행만 쓴다 (영문 코드 행 yr, signgu, ... 도 여기서 빠진다)
        rows = frame[frame[YEAR_COLUMN].astype(str).str.strip() == TARGET_YEAR]
        counts = pd.DataFrame({
            DISTRICT_COLUMN: rows[DISTRICT_COLUMN].astype(str).str.strip(),
            OCCURRENCE_COLUMN: _to_count(rows[OCCURRENCE_COLUMN]),
            ARREST_COLUMN: _to_count(rows[ARREST_COLUMN]),
        })
        totals = counts.groupby(DISTRICT_COLUMN, sort=False).sum()

        return [
            cls(district=district, crime_count=int(crime), arrest_count=int(arrest))
            for district, crime, arrest in zip(totals.index, totals[OCCURRENCE_COLUMN], totals[ARREST_COLUMN])
        ]
