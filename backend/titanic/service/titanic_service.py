import csv
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
TRAIN_CSV_PATH = DATA_DIR / "train.csv"
TEST_CSV_PATH = DATA_DIR / "test.csv"


class TitanicService:
    def __init__(self):
        pass

    def extract_train_data(
        self, data: list[dict[str, str]] | None = None
    ) -> list[dict[str, str]]:
        """Read train.csv rows into a list, log its length, and return it."""
        with TRAIN_CSV_PATH.open("r", encoding="utf-8", newline="") as train_file:
            rows = list(csv.DictReader(train_file))

        if data is None:
            data = rows
        else:
            data.extend(rows)

        print(f"train.csv 데이터 길이: {len(data)}")
        return data

    def get_titanic_summary(self) -> dict[str, int | float]:
        """Compute train/test counts, survivor count, and survival rate and log them."""
        train_data = self.extract_train_data([])

        with TEST_CSV_PATH.open("r", encoding="utf-8", newline="") as test_file:
            test_data = list(csv.DictReader(test_file))

        train_count = len(train_data)
        test_count = len(test_data)
        survived_count = sum(
            1 for row in train_data if str(row.get("Survived", "")).strip() == "1"
        )
        survival_rate = (
            round((survived_count / train_count) * 100, 1) if train_count else 0.0
        )

        print(f"테스트 데이터: {test_count}")
        print(f"학습 데이터 생존자: {survived_count}")
        print(f"학습 데이터 생존율: {survival_rate}%")

        return {
            "데이터 길이": train_count,
            "테스트 데이터": test_count,
            "학습 데이터 생존자": survived_count,
            "학습 데이터 생존율": survival_rate,
        }


if __name__ == "__main__":
    service = TitanicService()
    summary = service.get_titanic_summary()
    print(summary)
