import heapq
import math
from pathlib import Path

import numpy as np
import pandas as pd

from ..model.allocation_request import AllocationRequest
from ..model.allocation_result import AllocationResult, DistrictAllocation, WeightShare
from .map_service import BIN_COLORS

MERGE_PATH = Path(__file__).resolve().parent.parent / "data" / "derived_data" / "_merge.csv"

MODEL_NOTE = (
    "검거율 효과는 인구 1천 명당 CCTV와 검거율의 로그 회귀로 가정한 실습용 추정치입니다. "
    "범죄·검거는 2021년, CCTV·인구는 2025년 기준입니다."
)

STRATEGY_LABELS = {
    "integer_programming": "정수계획법",
    "proportional": "비례 배분",
    "weighted": "가중치 배분",
    "greedy": "탐욕 알고리즘",
    "equal": "균등 배분",
    "genetic": "유전 알고리즘",
}

# (가중치 key, 화면 레이블) — 지도 지표 패널과 같은 순서
METRIC_LABELS = [
    ("crime_count", "범죄 건수"),
    ("crime_per_10k", "인구 1만 명당 범죄"),
    ("arrest_count", "검거 건수"),
    ("cctv_count", "CCTV 수"),
    ("population", "인구"),
]


class SessionError(Exception):
    """Raised when the simulation session cannot be used (e.g. every weight is 0)."""


class AllocationDataError(Exception):
    """Raised when the district data for the allocation cannot be read."""


class SeoulService:
    """Turn the simulation session from the request into properties."""

    def __init__(self):
        self._year: int = 0
        self._target_count: int = 0
        self._min_per_district: int = 0
        self._max_per_district: int = 0
        self._strategy: str = ""
        self._weights: dict[str, int] = {}

    def load_session(self, request: AllocationRequest) -> None:
        """Parameterize the request session into this service's properties."""
        weights = request.weights.model_dump()
        if sum(weights.values()) == 0:
            raise SessionError("가중치를 하나 이상 0보다 크게 설정하세요.")

        self._year = request.year
        self._target_count = request.target_count
        self._min_per_district = request.min_per_district
        self._max_per_district = request.max_per_district
        self._strategy = request.strategy
        self._weights = weights

    @property
    def year(self) -> int:
        return self._year

    @property
    def target_count(self) -> int:
        return self._target_count

    @property
    def min_per_district(self) -> int:
        return self._min_per_district

    @property
    def max_per_district(self) -> int:
        return self._max_per_district

    @property
    def strategy(self) -> str:
        return self._strategy

    @property
    def strategy_label(self) -> str:
        return STRATEGY_LABELS[self._strategy]

    @property
    def weights(self) -> dict[str, int]:
        return dict(self._weights)

    @property
    def weight_shares(self) -> dict[str, float]:
        """Each weight as a share of the total (sums to 1)."""
        total = sum(self._weights.values())
        return {key: round(value / total, 4) for key, value in self._weights.items()}

    def _load_districts(self) -> pd.DataFrame:
        try:
            frame = pd.read_csv(MERGE_PATH, encoding="utf-8-sig")
        except (OSError, ValueError) as error:
            raise AllocationDataError("자치구 데이터(_merge.csv)를 읽지 못했습니다.") from error
        columns = ["구분", "cctv", "범죄", "검거", "인구수"]
        if not set(columns) <= set(frame.columns) or frame[columns].isna().any().any():
            raise AllocationDataError("자치구 데이터(_merge.csv)의 형식이 올바르지 않습니다.")
        frame = frame[columns].copy()
        frame["arrest_rate"] = frame["검거"] / frame["범죄"]
        return frame

    @staticmethod
    def _fit_slope(frame: pd.DataFrame) -> float:
        """Log regression: arrest_rate = a + b × ln(CCTV per 1,000 residents). Returns b."""
        density = np.log(frame["cctv"] / frame["인구수"] * 1_000)
        slope, _ = np.polyfit(density, frame["arrest_rate"], 1)
        if slope <= 0:
            raise AllocationDataError("CCTV가 늘수록 검거율이 오르는 관계가 데이터에서 나타나지 않습니다.")
        return float(slope)

    @staticmethod
    def _rate_gain(rate: float, existing: int, new: int, slope: float) -> float:
        """Expected arrest-rate increase for `new` cameras, capped so the rate stays ≤ 100%.

        Population cancels out: ln((c + x) / pop) − ln(c / pop) = ln((c + x) / c).
        """
        return min(max(slope * math.log1p(new / existing), 0.0), max(1.0 - rate, 0.0))

    def _optimize(self, frame: pd.DataFrame, slope: float) -> list[int]:
        """Greedy marginal allocation; optimal because each district's gain is concave."""
        count = len(frame)
        if self._min_per_district * count > self._target_count:
            raise SessionError(
                f"자치구별 최소 {self._min_per_district}대 × {count}개 구가 "
                f"목표 {self._target_count}대보다 많습니다."
            )
        if self._max_per_district * count < self._target_count:
            raise SessionError(
                f"자치구별 최대 {self._max_per_district}대 × {count}개 구로는 "
                f"목표 {self._target_count}대를 채울 수 없습니다."
            )

        crimes = frame["범죄"].to_numpy(dtype=float)
        rates = frame["arrest_rate"].to_numpy(dtype=float)
        existing = frame["cctv"].to_numpy(dtype=int)

        def gain(index: int, new: int) -> float:
            """Extra expected arrests from the (new + 1)-th camera in this district."""
            before = self._rate_gain(rates[index], existing[index], new, slope)
            after = self._rate_gain(rates[index], existing[index], new + 1, slope)
            return crimes[index] * (after - before)

        allocation = [self._min_per_district] * count
        remaining = self._target_count - self._min_per_district * count
        heap = [
            (-gain(index, allocation[index]), index)
            for index in range(count)
            if allocation[index] < self._max_per_district
        ]
        heapq.heapify(heap)
        while remaining > 0:
            _, index = heapq.heappop(heap)
            allocation[index] += 1
            remaining -= 1
            if allocation[index] < self._max_per_district:
                heapq.heappush(heap, (-gain(index, allocation[index]), index))
        return allocation

    def build_result(self) -> AllocationResult:
        frame = self._load_districts()
        slope = self._fit_slope(frame)
        frame["new_cctv"] = self._optimize(frame, slope)
        frame["expected_rate"] = [
            row.arrest_rate + self._rate_gain(row.arrest_rate, int(row.cctv), int(row.new_cctv), slope)
            for row in frame.itertuples()
        ]
        # 지도 색: 신규 배분 대수를 최소~최대 구간 5단계로 나눈다 (같은 대수는 같은 색)
        max_new = int(frame["new_cctv"].max())
        min_new = int(frame["new_cctv"].min())
        spread = max_new - min_new
        frame["bin"] = [
            min(int((value - min_new) / spread * len(BIN_COLORS)), len(BIN_COLORS) - 1) if spread else 0
            for value in frame["new_cctv"]
        ]
        frame = frame.sort_values(["new_cctv", "범죄"], ascending=False).reset_index(drop=True)

        total_crimes = float(frame["범죄"].sum())
        current_arrests = float(frame["검거"].sum())
        expected_arrests = float((frame["expected_rate"] * frame["범죄"]).sum())
        current_rate = round(current_arrests / total_crimes * 100, 2)
        expected_rate = round(expected_arrests / total_crimes * 100, 2)

        shares = self.weight_shares
        return AllocationResult(
            year=self.year,
            target_count=self.target_count,
            min_per_district=self.min_per_district,
            max_per_district=self.max_per_district,
            strategy=self.strategy,
            strategy_label=self.strategy_label,
            weight_shares=[
                WeightShare(key=key, label=label, weight=self._weights[key], share=shares[key])
                for key, label in METRIC_LABELS
            ],
            current_arrest_rate=current_rate,
            expected_arrest_rate=expected_rate,
            expected_additional_arrests=round(expected_arrests - current_arrests),
            allocations=[
                DistrictAllocation(
                    rank=rank,
                    district_name=str(row["구분"]),
                    existing_cctv=int(row["cctv"]),
                    new_cctv=int(row["new_cctv"]),
                    total_cctv=int(row["cctv"] + row["new_cctv"]),
                    current_arrest_rate=round(row["arrest_rate"] * 100, 2),
                    expected_arrest_rate=round(row["expected_rate"] * 100, 2),
                    fill_color=BIN_COLORS[int(row["bin"])],
                    ratio=round(row["new_cctv"] / max_new, 4) if max_new else 0.0,
                )
                for rank, (_, row) in enumerate(frame.iterrows(), start=1)
            ],
            model_note=MODEL_NOTE,
        )
