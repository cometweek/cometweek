import json
from pathlib import Path

import pandas as pd

from ..model.district_map_response import (
    DistrictFeature,
    DistrictMapResponse,
    DistrictMetricValue,
    MapMetric,
)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
MERGE_PATH = DATA_DIR / "derived_data" / "_merge.csv"
GEO_PATH = DATA_DIR / "geo_data" / "seoul.json"

SOURCE_NOTE = "Folium 지도와 같은 자치구별 지표입니다. 범죄·검거는 2021년, CCTV·인구는 2025년 기준입니다."
# ColorBrewer Reds 5단계 (5분위)
BIN_COLORS = ["#fee5d9", "#fcae91", "#fb6a4a", "#de2d26", "#a50f15"]

# (응답 key, 화면 레이블, _merge.csv 컬럼, 단위, 소수 자릿수)
METRIC_DEFINITIONS = [
    ("crime_count", "범죄 건수 (2021)", "범죄", "건", 0),
    ("crime_per_10k", "인구 1만 명당 범죄", "crime_per_10k", "건", 1),
    ("arrest_count", "검거 건수 (2021)", "검거", "건", 0),
    ("cctv_count", "CCTV 수 (2025)", "cctv", "대", 0),
    ("population", "인구 (2025)", "인구수", "명", 0),
]


class MapDataError(Exception):
    """Raised when the map source files are missing or do not match."""


class MapService:
    def __init__(self):
        pass

    def get_district_map(self) -> DistrictMapResponse:
        """Build Seoul district map data: quintile colors, metric values."""
        if not MERGE_PATH.is_file() or not GEO_PATH.is_file():
            raise MapDataError("지도 데이터 파일(_merge.csv, seoul.json)이 없습니다.")

        frame = pd.read_csv(MERGE_PATH, encoding="utf-8-sig").set_index("구분")
        frame["crime_per_10k"] = (frame["범죄"] / frame["인구수"] * 10000).round(1)
        geo = json.loads(GEO_PATH.read_text(encoding="utf-8"))

        column_max = {column: float(frame[column].max()) for _, _, column, _, _ in METRIC_DEFINITIONS}
        bin_indexes = {
            key: pd.qcut(frame[column], q=len(BIN_COLORS), labels=False)
            for key, _, column, _, _ in METRIC_DEFINITIONS
        }

        districts: list[DistrictFeature] = []
        for feature in geo["features"]:
            name = feature["properties"]["name"]
            if name not in frame.index:
                raise MapDataError(f"{name}의 통계 데이터가 없습니다.")
            row = frame.loc[name]
            districts.append(DistrictFeature(
                district_name=name,
                # GeoJSON 좌표 순서 그대로 [경도, 위도]
                coordinates=feature["geometry"]["coordinates"],
                police_location=[float(row["경도"]), float(row["위도"])],
                fill_colors={key: BIN_COLORS[int(index[name])] for key, index in bin_indexes.items()},
                metric_values=[
                    DistrictMetricValue(
                        key=key,
                        value_text=f"{row[column]:,.{digits}f}{unit}",
                        ratio=round(float(row[column]) / column_max[column], 4) if column_max[column] else 0.0,
                    )
                    for key, _, column, unit, digits in METRIC_DEFINITIONS
                ],
            ))

        return DistrictMapResponse(
            source_note=SOURCE_NOTE,
            legend_colors=BIN_COLORS,
            metrics=[MapMetric(key=key, label=label) for key, label, _, _, _ in METRIC_DEFINITIONS],
            districts=districts,
        )
