import csv 
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


class TitanicModel:
    """Loads Titanic dataset summary metrics from CSV files."""

    def __init__(self, data_dir: Path = DATA_DIR) -> None:
        self.data_dir = data_dir

    def load_summary_counts(self) -> dict[str, int | float]:
        """Return train count, test count, survivor count, and survival rate."""
        train_path = self.data_dir / "train.csv"
        test_path = self.data_dir / "test.csv"

        if not train_path.exists() or not test_path.exists():
            raise FileNotFoundError("타이타닉 데이터 파일을 찾을 수 없습니다.")

        with train_path.open("r", encoding="utf-8", newline="") as train_file:
            train_rows = list(csv.DictReader(train_file))

        with test_path.open("r", encoding="utf-8", newline="") as test_file:
            test_rows = list(csv.DictReader(test_file))

        train_count = len(train_rows)
        test_count = len(test_rows)
        survived_count = sum(
            1 for row in train_rows if str(row.get("Survived", "")).strip() == "1"
        )
        survival_rate = (
            round((survived_count / train_count) * 100, 1) if train_count else 0.0
        )

        return {
            "train_count": train_count,
            "test_count": test_count,
            "survived_count": survived_count,
            "survival_rate": survival_rate,
        }
