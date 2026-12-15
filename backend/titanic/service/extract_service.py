import csv
import re
import statistics
from pathlib import Path

from ..model.titanic_model import TitanicModel
from ..model.feature_profile import FeatureProfile, HandlingOption

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
TRAIN_CSV_PATH = DATA_DIR / "train.csv"
TEST_CSV_PATH = DATA_DIR / "test.csv"

HANDLING_OPTION_LABELS = {
    "keep": "그대로 사용",
    "drop": "제거",
    "one_hot_encode": "원-핫 인코딩",
    "label_encode": "라벨 인코딩",
    "title_extract": "호칭 추출 후 인코딩",
    "binning": "구간화",
    "median_impute": "중앙값 대체",
    "mean_impute": "평균값 대체",
    "mode_impute_label_encode": "최빈값 대체 후 라벨 인코딩",
    "standardize": "표준화",
    "log_transform": "로그 변환",
    "family_size": "가족 수로 합치기",
    "has_cabin_flag": "객실 유무 플래그",
    "deck_extract": "갑판 문자 추출",
}

# (feature_name, label_ko, scale, default_used, default_method, handling_options)
FEATURE_METADATA = [
    ("PassengerId", "승객 번호", "명목", False, "drop", ["drop", "keep"]),
    ("Pclass", "객실 등급", "순서", True, "keep", ["keep", "one_hot_encode"]),
    ("Name", "이름", "명목", True, "title_extract", ["title_extract", "drop"]),
    ("Sex", "성별", "명목", True, "label_encode", ["label_encode", "one_hot_encode"]),
    ("Age", "나이", "비율", True, "binning", ["binning", "median_impute", "mean_impute", "drop"]),
    ("SibSp", "형제·배우자 수", "비율", True, "keep", ["keep", "family_size", "binning"]),
    ("Parch", "부모·자녀 수", "비율", True, "keep", ["keep", "family_size", "binning"]),
    ("Ticket", "승선권 번호", "명목", False, "drop", ["drop", "keep"]),
    ("Fare", "운임", "비율", True, "binning", ["binning", "standardize", "log_transform"]),
    ("Cabin", "객실 번호", "명목", False, "drop", ["drop", "has_cabin_flag", "deck_extract"]),
    ("Embarked", "탑승 항구", "명목", True, "mode_impute_label_encode", ["mode_impute_label_encode", "one_hot_encode"]),
]

DERIVED_FEATURE_METADATA = [
    ("Title", "호칭", "명목", True, "label_encode", ["label_encode", "one_hot_encode", "drop"]),
    ("AgeGroup", "나이대", "순서", True, "keep", ["keep", "one_hot_encode", "drop"]),
    ("FareBand", "운임 밴드", "순서", True, "keep", ["keep", "one_hot_encode", "drop"]),
]

# Title text between comma and period, as in TitanicModel.encode_title
TITLE_PATTERN = re.compile(r",\s*([^\.,]+)\.")


class TitanicDataError(Exception):
    """Raised when the Titanic CSV data cannot be read or processed."""


def _read_csv(csv_path: Path) -> list[dict[str, str]]:
    """Read a CSV file into a list of rows, raising TitanicDataError on failure."""
    try:
        with csv_path.open("r", encoding="utf-8", newline="") as csv_file:
            return list(csv.DictReader(csv_file))
    except FileNotFoundError as error:
        raise TitanicDataError(f"{csv_path.name} 파일을 찾을 수 없습니다.") from error
    except (OSError, UnicodeDecodeError, csv.Error) as error:
        raise TitanicDataError(f"{csv_path.name} 파일을 읽을 수 없습니다: {error}") from error


def read_csv(file_name: str) -> list[dict[str, str]]:
    """Read a CSV file in the titanic data directory by file name."""
    return _read_csv(DATA_DIR / file_name)


def read_train() -> list[dict[str, str]]:
    """Read train.csv rows."""
    return _read_csv(TRAIN_CSV_PATH)


def _infer_data_type(values: list[str]) -> str:
    """Return int, float, or string depending on whether all values parse as numbers."""
    try:
        for value in values:
            int(value)
        return "int"
    except ValueError:
        pass
    try:
        for value in values:
            float(value)
        return "float"
    except ValueError:
        return "string"


def _build_profile(metadata: tuple[str, str, str, bool, str, list[str]], raw_values: list[str]) -> FeatureProfile:
    """Build a FeatureProfile from feature metadata and its raw column values ("" means missing)."""
    feature_name, label_ko, scale, default_used, default_method, option_values = metadata
    present_values = [value for value in raw_values if value]
    data_type = _infer_data_type(present_values)

    outlier_count = None
    if scale == "비율" and data_type in ("int", "float"):
        outlier_count = _count_iqr_outliers([float(value) for value in present_values])

    return FeatureProfile(
        feature_name=feature_name,
        label_ko=label_ko,
        data_type=data_type,
        scale=scale,
        missing_count=len(raw_values) - len(present_values),
        outlier_count=outlier_count,
        default_used=default_used,
        default_method=default_method,
        handling_options=[
            HandlingOption(value=value, label=HANDLING_OPTION_LABELS[value])
            for value in option_values
        ],
    )


def _count_iqr_outliers(numbers: list[float]) -> int:
    """Count values outside Q1 - 1.5 * IQR and Q3 + 1.5 * IQR."""
    if len(numbers) < 2:
        return 0
    q1, _, q3 = statistics.quantiles(numbers, n=4, method="inclusive")
    iqr = q3 - q1
    lower_bound = q1 - 1.5 * iqr
    upper_bound = q3 + 1.5 * iqr
    return sum(1 for number in numbers if number < lower_bound or number > upper_bound)


class ExtractService:
    def __init__(self):
        pass

    def extract_train_data(
        self, data: list[dict[str, str]] | None = None
    ) -> list[dict[str, str]]:
        """Read train.csv rows into a list, log its length, and return it."""
        rows = _read_csv(TRAIN_CSV_PATH)

        if data is None:
            data = rows
        else:
            data.extend(rows)

        print(f"train.csv 데이터 길이: {len(data)}")
        return data

    def get_titanic_summary(self) -> dict[str, int | float]:
        """Compute train/test counts, survivor count, and survival rate and log them."""
        train_data = self.extract_train_data([])
        test_data = _read_csv(TEST_CSV_PATH)

        count = len(train_data)
        test_count = len(test_data)
        survivor_count = sum(
            1 for row in train_data if str(row.get("Survived", "")).strip() == "1"
        )
        survival_rate = (
            round((survivor_count / count) * 100, 1) if count else 0.0
        )

        summary = {
            "count": count,
            "test_count": test_count,
            "survivor_count": survivor_count,
            "survival_rate": survival_rate,
        }

        print(f"Titanic data summary: {summary}")
        return summary

    def get_feature_profiles(self) -> list[FeatureProfile]:
        """Profile each train.csv feature: data type, missing count, and IQR outliers."""
        train_data = self.extract_train_data([])
        return [
            _build_profile(metadata, [str(row.get(metadata[0], "")).strip() for row in train_data])
            for metadata in FEATURE_METADATA
        ]

    def get_derived_feature_profiles(self) -> list[FeatureProfile]:
        """Derive Title, AgeGroup, and FareBand from train.csv with TitanicModel encoders and profile them."""
        train_data = self.extract_train_data([])

        # Missing columns (KeyError) and non-numeric values (ValueError) in
        # TitanicModel.from_row or its encoders are reported as data errors.
        try:
            derived_values: dict[str, list[str]] = {"Title": [], "AgeGroup": [], "FareBand": []}
            for row in train_data:
                passenger = TitanicModel.from_row(row)

                title_match = TITLE_PATTERN.search(str(row.get("Name", "")))
                derived_values["Title"].append(title_match.group(1).strip() if title_match else "")

                # Missing Age/Fare stay "" so missing_count reflects the raw data.
                age_text = str(row.get("Age", "")).strip()
                derived_values["AgeGroup"].append(str(passenger.encode_age()) if age_text else "")

                fare_text = str(row.get("Fare", "")).strip()
                derived_values["FareBand"].append(str(passenger.encode_fare()) if fare_text else "")
        except (KeyError, ValueError) as error:
            raise TitanicDataError(f"파생 피처를 만들 수 없습니다: {error}") from error

        return [
            _build_profile(metadata, derived_values[metadata[0]])
            for metadata in DERIVED_FEATURE_METADATA
        ]


if __name__ == "__main__":
    service = ExtractService()
    summary = service.get_titanic_summary()
    print(summary)
