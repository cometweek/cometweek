import io
import struct
import threading
from pathlib import Path

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt  # noqa: E402  (Agg 백엔드를 먼저 지정해야 한다)
import pandas as pd  # noqa: E402
import seaborn as sns  # noqa: E402

from ..model.district_comparison_response import (  # noqa: E402
    ArrestOutlier,
    ChartTab,
    DistrictComparisonResponse,
)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
CRIME_PATH = DATA_DIR / "crime.csv"
CCTV_PATH = DATA_DIR / "cctv.xlsx"
POPULATION_PATH = DATA_DIR / "population.csv"

BASE_YEAR = 2021
CHART_DPI = 110
IMAGE_PATH_PREFIX = "/seoul/district-comparison/charts"

SCATTER_TABS = [
    ("crime_types", "범죄 유형 간 관계"),
    ("population_cctv_occurrence", "인구·CCTV와 발생"),
    ("population_cctv_arrest", "인구·CCTV와 검거율"),
    ("population_adjusted", "인구 보정 전후"),
]
HEATMAP_TABS = [
    ("arrest_rate", "유형별 검거율"),
    ("occurrence_index", "유형별 발생 지수"),
]


class ComparisonDataError(Exception):
    """Raised when the source files are missing or the districts do not line up."""


def _to_number(column: pd.Series) -> pd.Series:
    """'1,234' -> 1234. Blank cells stay NaN so they are not mistaken for 0."""
    text = column.astype(str).str.strip().str.replace(",", "")
    return pd.to_numeric(text.replace({"": None, "nan": None}), errors="coerce")


def _signed(value: float) -> str:
    return f"{value:+.2f}"


def _with_and(word: str) -> str:
    """Attach 와/과: '절도' -> '절도와', '살인' -> '살인과' (받침이 있으면 과)."""
    last = word[-1]
    has_final_consonant = "가" <= last <= "힣" and (ord(last) - ord("가")) % 28 != 0
    return f"{word}{'과' if has_final_consonant else '와'}"


def _png_size(png: bytes) -> tuple[int, int]:
    """Width and height from the PNG IHDR header."""
    width, height = struct.unpack(">II", png[16:24])
    return width, height


class DistrictComparisonService:
    """Seaborn charts that compare Seoul's 25 districts (2021)."""

    def __init__(self):
        self._lock = threading.Lock()
        self._charts: dict[str, bytes] = {}
        self._descriptions: dict[str, str] = {}
        self._outlier: ArrestOutlier | None = None

    # ---------- 데이터 ----------

    def _load_frames(self) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """Return (occurrence by type, arrest by type, district totals with cctv/population)."""
        for path in (CRIME_PATH, CCTV_PATH, POPULATION_PATH):
            if not path.is_file():
                raise ComparisonDataError(f"{path.name} 파일이 없습니다.")

        crime = pd.read_csv(CRIME_PATH, encoding="utf-8-sig")
        crime = crime[crime["기준년"].astype(str).str.strip() == str(BASE_YEAR)].copy()
        crime["시군구"] = crime["시군구"].astype(str).str.strip()
        crime["occurrence"] = _to_number(crime["발생(건)"])
        crime["arrest"] = _to_number(crime["검거(건)"])
        occurrence = crime.pivot(index="시군구", columns="범죄별", values="occurrence")
        arrest = crime.pivot(index="시군구", columns="범죄별", values="arrest")

        cctv_raw = pd.read_excel(CCTV_PATH, header=None)
        header_rows = cctv_raw.index[cctv_raw[2].astype(str).str.strip() == "구분"]
        if len(header_rows) == 0:
            raise ComparisonDataError("cctv.xlsx에서 '구분' 머리글 행을 찾지 못했습니다.")
        header_row = header_rows[0]
        cctv = cctv_raw.iloc[header_row + 1:].copy()
        cctv.columns = cctv_raw.iloc[header_row].astype(str).str.strip()
        cctv["구분"] = cctv["구분"].astype(str).str.strip()
        cctv = cctv[cctv["구분"].isin(occurrence.index)].set_index("구분")
        cctv_count = _to_number(cctv[f"{BASE_YEAR}년"])

        population = pd.read_csv(POPULATION_PATH, encoding="utf-8-sig")
        population["구명"] = population["구명"].astype(str).str.strip()
        population = population[
            (population["통계연도"].astype(str).str.strip() == str(BASE_YEAR))
            & (population["구명"] != "계")
        ].set_index("구명")

        totals = pd.DataFrame({
            "occurrence": occurrence.sum(axis=1),
            "arrest": arrest.sum(axis=1),
            "cctv": cctv_count,
            "population": _to_number(population["인구수"]),
        })
        if len(totals) != 25 or totals.isna().any().any():
            raise ComparisonDataError("2021년 자료에서 25개 구가 모두 맞지 않습니다.")
        totals["arrest_rate"] = totals["arrest"] / totals["occurrence"] * 100
        totals["cctv_per_1k"] = totals["cctv"] / totals["population"] * 1000
        totals["occurrence_per_10k"] = totals["occurrence"] / totals["population"] * 10000
        return occurrence, arrest, totals

    # ---------- 그래프 ----------

    @staticmethod
    def _to_png(figure: plt.Figure) -> bytes:
        buffer = io.BytesIO()
        figure.savefig(buffer, format="png", dpi=CHART_DPI, bbox_inches="tight", facecolor="white")
        plt.close(figure)
        return buffer.getvalue()

    @staticmethod
    def _regression_pair(
        totals: pd.DataFrame,
        pairs: list[tuple[str, str, str, str, float]],
    ) -> tuple[plt.Figure, list[float]]:
        """Two regplots side by side. Each pair: (x column, y column, x label, y label, x divisor)."""
        figure, axes = plt.subplots(1, 2, figsize=(9, 3.8))
        coefficients: list[float] = []
        for axis, (x_column, y_column, x_label, y_label, divisor) in zip(axes, pairs):
            x_values = totals[x_column] / divisor
            coefficient = totals[x_column].corr(totals[y_column])
            coefficients.append(coefficient)
            sns.regplot(x=x_values, y=totals[y_column], ax=axis, ci=95, scatter_kws={"s": 22})
            axis.set_title(f"r = {_signed(coefficient)}", fontsize=10)
            axis.set_xlabel(x_label)
            axis.set_ylabel(y_label)
        figure.tight_layout()
        return figure, coefficients

    def _render_all(self) -> None:
        occurrence, arrest, totals = self._load_frames()
        sns.set_theme(style="ticks", font="Malgun Gothic", rc={"axes.unicode_minus": False})
        charts: dict[str, bytes] = {}
        descriptions: dict[str, str] = {}

        # 범죄 유형 간 관계: 5×5 산점도 행렬
        grid = sns.pairplot(occurrence, kind="reg", height=1.7, plot_kws={"scatter_kws": {"s": 12}})
        charts["crime_types"] = self._to_png(grid.figure)
        correlation = occurrence.corr()
        pairs = [
            (correlation.loc[a, b], a, b)
            for i, a in enumerate(correlation.columns)
            for b in correlation.columns[i + 1:]
        ]
        strongest, weakest = max(pairs), min(pairs)
        descriptions["crime_types"] = (
            f"자치구별 5개 범죄 유형의 발생 건수입니다. 가장 강한 관계는 {_with_and(strongest[1])} {strongest[2]}"
            f"(r = {_signed(strongest[0])}), 가장 약한 관계는 {_with_and(weakest[1])} {weakest[2]}"
            f"(r = {_signed(weakest[0])})입니다."
        )

        figure, (population_r, cctv_r) = self._regression_pair(totals, [
            ("population", "occurrence", "인구 (만 명)", "발생 건수", 10000),
            ("cctv", "occurrence", "CCTV (대)", "발생 건수", 1),
        ])
        charts["population_cctv_occurrence"] = self._to_png(figure)
        descriptions["population_cctv_occurrence"] = (
            f"인구와 5대 범죄 발생 건수의 상관계수는 {_signed(population_r)}, "
            f"CCTV 대수와 발생 건수의 상관계수는 {_signed(cctv_r)}입니다."
        )

        figure, (population_r, cctv_r) = self._regression_pair(totals, [
            ("population", "arrest_rate", "인구 (만 명)", "검거율 (%)", 10000),
            ("cctv", "arrest_rate", "CCTV (대)", "검거율 (%)", 1),
        ])
        charts["population_cctv_arrest"] = self._to_png(figure)
        descriptions["population_cctv_arrest"] = (
            f"인구와 전체 검거율의 상관계수는 {_signed(population_r)}, "
            f"CCTV 대수와 검거율의 상관계수는 {_signed(cctv_r)}입니다."
        )

        figure, (raw_r, adjusted_r) = self._regression_pair(totals, [
            ("cctv", "occurrence", "CCTV (대)", "발생 건수", 1),
            ("cctv_per_1k", "occurrence_per_10k", "인구 1천 명당 CCTV (대)", "인구 1만 명당 발생 건수", 1),
        ])
        charts["population_adjusted"] = self._to_png(figure)
        descriptions["population_adjusted"] = (
            f"CCTV 대수와 5대 범죄 발생 건수의 상관계수는 {_signed(raw_r)}입니다. "
            f"인구 1천 명당 CCTV 대수와 1만 명당 발생 건수로 바꾸면 {_signed(adjusted_r)}입니다."
        )

        # 유형별 검거율: 전체 검거율 순, 발생 0건은 계산하지 않는다(NaN)
        arrest_rate = (arrest / occurrence.where(occurrence > 0) * 100).loc[
            totals["arrest_rate"].sort_values(ascending=False).index
        ]
        figure, axis = plt.subplots(figsize=(8, 10))
        sns.heatmap(
            arrest_rate, ax=axis, cmap="rocket", vmin=0, vmax=100, annot=True, fmt=".1f",
            linewidths=0.6, linecolor="white", cbar_kws={"label": "검거율 (%)", "shrink": 0.6},
        )
        axis.set_xlabel("")
        axis.set_ylabel("")
        charts["arrest_rate"] = self._to_png(figure)
        over_100 = int((arrest_rate > 100).sum().sum())
        descriptions["arrest_rate"] = (
            "전체 검거율 순으로 정렬했습니다. 단위는 %이며 색상은 100%에서 가장 밝아집니다. "
            f"100%를 넘는 {over_100}개 셀도 수치는 그대로 표시합니다."
        )

        # 유형별 발생 지수: 유형별 25개 구 최댓값 = 1, 발생 합계 순
        occurrence_index = (occurrence / occurrence.max()).loc[
            totals["occurrence"].sort_values(ascending=False).index
        ]
        figure, axis = plt.subplots(figsize=(8, 10))
        sns.heatmap(
            occurrence_index, ax=axis, cmap="rocket_r", vmin=0, vmax=1, annot=True, fmt=".2f",
            linewidths=0.6, linecolor="white", cbar_kws={"label": "발생 지수", "shrink": 0.6},
        )
        axis.set_xlabel("")
        axis.set_ylabel("")
        charts["occurrence_index"] = self._to_png(figure)
        descriptions["occurrence_index"] = (
            "유형마다 25개 구 최댓값을 1로 둔 발생 지수입니다. 5대 범죄 발생 건수 합계 순으로 정렬했습니다. "
            "인구를 반영하지 않은 값이므로 사건이 많은 구가 위에 옵니다."
        )

        district, crime_type = arrest_rate.stack().idxmax()
        self._outlier = ArrestOutlier(
            district=district,
            crime_type=crime_type,
            occurrence_count=int(occurrence.loc[district, crime_type]),
            arrest_count=int(arrest.loc[district, crime_type]),
            arrest_rate=round(float(arrest_rate.loc[district, crime_type]), 1),
        )
        self._charts = charts
        self._descriptions = descriptions

    def _ensure_rendered(self) -> None:
        # matplotlib은 스레드에 안전하지 않으므로 한 번에 하나만 그리고, 결과는 재사용한다.
        with self._lock:
            if not self._charts:
                self._render_all()

    # ---------- 공개 메서드 ----------

    def get_comparison(self) -> DistrictComparisonResponse:
        self._ensure_rendered()

        def to_tabs(definitions: list[tuple[str, str]]) -> list[ChartTab]:
            tabs = []
            for key, label in definitions:
                width, height = _png_size(self._charts[key])
                tabs.append(ChartTab(
                    key=key,
                    label=label,
                    description=self._descriptions[key],
                    image_path=f"{IMAGE_PATH_PREFIX}/{key}.png",
                    width=width,
                    height=height,
                ))
            return tabs

        if self._outlier is None:
            raise ComparisonDataError("검거율 자료를 계산하지 못했습니다.")
        return DistrictComparisonResponse(
            base_year=BASE_YEAR,
            scatter_tabs=to_tabs(SCATTER_TABS),
            heatmap_tabs=to_tabs(HEATMAP_TABS),
            arrest_outlier=self._outlier,
        )

    def get_chart_png(self, chart_key: str) -> bytes:
        """PNG bytes of one chart. Raises KeyError for an unknown key."""
        self._ensure_rendered()
        return self._charts[chart_key]
