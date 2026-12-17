from dataclasses import dataclass

import pandas as pd

YEAR_COLUMN = "통계연도"
DISTRICT_COLUMN = "구명"
POPULATION_COLUMN = "인구수"
TARGET_YEAR = "2025"
TOTAL_LABEL = "계"


@dataclass
class PopulationModel:
    """Population of one Seoul district in 2025."""

    district: str
    population_count: int

    @classmethod
    def from_frame(cls, frame: pd.DataFrame) -> list["PopulationModel"]:
        """Keep the 2025 district rows of population.csv; skip the '계' (Seoul total) row.

        Read the file with pd.read_csv(path, encoding="utf-8-sig"): it starts with a BOM.
        """
        # 2025년 행만 쓴다 (영문 코드 행 stats_yr, sigungu_nm, ... 도 여기서 빠진다)
        rows = frame[frame[YEAR_COLUMN].astype(str).str.strip() == TARGET_YEAR]
        districts = rows[DISTRICT_COLUMN].astype(str).str.strip()
        rows = rows[districts != TOTAL_LABEL]
        districts = districts[districts != TOTAL_LABEL]
        populations = pd.to_numeric(
            rows[POPULATION_COLUMN].astype(str).str.replace(",", ""), errors="raise"
        ).astype(int)

        return [
            cls(district=district, population_count=int(population))
            for district, population in zip(districts, populations)
        ]
