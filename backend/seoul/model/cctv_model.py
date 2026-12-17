from dataclasses import dataclass

import pandas as pd

DISTRICT_COLUMN = "구분"
COUNT_COLUMN = "2025년"
TOTAL_LABEL = "계"


@dataclass
class CCTVModel:
    """Number of crime-prevention CCTVs in one Seoul district in 2025."""

    district: str
    cctv_count: int

    @classmethod
    def from_frame(cls, frame: pd.DataFrame) -> list["CCTVModel"]:
        """Convert the cctv.xlsx table (columns 구분, 2025년) to one model per district.

        Read the file with pd.read_excel(path, header=2, skipfooter=2):
        two title rows above the table and two footnote rows below it.
        """
        districts = frame[[DISTRICT_COLUMN, COUNT_COLUMN]].copy()
        districts[DISTRICT_COLUMN] = districts[DISTRICT_COLUMN].astype(str).str.strip()
        # '계' 행은 전체 합계라 구가 아니다
        districts = districts[districts[DISTRICT_COLUMN] != TOTAL_LABEL]
        districts[COUNT_COLUMN] = pd.to_numeric(
            districts[COUNT_COLUMN].astype(str).str.replace(",", ""), errors="raise"
        ).astype(int)

        return [
            cls(district=district, cctv_count=int(count))
            for district, count in zip(districts[DISTRICT_COLUMN], districts[COUNT_COLUMN])
        ]
