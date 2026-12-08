import csv
from pathlib import Path

TRAIN_CSV_PATH = Path(__file__).resolve().parent.parent / "data" / "train.csv"


class TitanicService:
    def __init__(self):
        pass

    @staticmethod
    def extract_train_data() -> list[dict[str, str]]:
        """Extract rows from train.csv into a list and log its length."""
        with TRAIN_CSV_PATH.open("r", encoding="utf-8", newline="") as train_file:
            train_data = list(csv.DictReader(train_file))
        print(f"train.csv 데이터 길이: {len(train_data)}")
        return train_data

    def get_summary_stats(self) -> list[dict[str, str | int]]:
        """Return zeroed summary stats payload for the dashboard."""
        return [
            {"label": "학습 데이터", "value": 0},
            {"label": "테스트 데이터", "value": 0},
            {"label": "학습 데이터 생존자", "value": 0},
            {"label": "학습 데이터 생존율", "value": 0},
        ]

if __name__ == "__main__":
    data = TitanicService.extract_train_data()