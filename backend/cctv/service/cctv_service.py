import csv
from pathlib import Path

from ..model.cctv_model import CctvModel

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
CCTV_CSV_PATH = DATA_DIR / "cctv_in_seoul.csv"


class CctvDataError(Exception):
    """Raised when the cctv data cannot be read or processed."""


def _read_csv(csv_path: Path) -> list[dict[str, str]]:
    """Read a CSV file into a list of rows, raising CctvDataError on failure."""
    try:
        with csv_path.open("r", encoding="utf-8", newline="") as csv_file:
            return list(csv.DictReader(csv_file))
    except FileNotFoundError as error:
        raise CctvDataError(f"{csv_path.name} 파일을 찾을 수 없습니다.") from error
    except (OSError, UnicodeDecodeError, csv.Error) as error:
        raise CctvDataError(f"{csv_path.name} 파일을 읽을 수 없습니다: {error}") from error


class CctvService:
    """Loads cctv data and runs its use cases."""

    def __init__(self):
        pass

    def extract_cctv_data(self) -> list[CctvModel]:
        """Read cctv_in_seoul.csv rows and convert each to a CctvModel."""
        rows = _read_csv(CCTV_CSV_PATH)

        # Missing columns (KeyError) and invalid values (ValueError)
        # are reported as data errors.
        try:
            items = [CctvModel.from_row(row) for row in rows]
        except (KeyError, ValueError) as error:
            raise CctvDataError(f"데이터를 변환할 수 없습니다: {error}") from error

        print(f"cctv_in_seoul.csv 데이터 길이: {len(items)}")
        return items

    def get_cctv_summary(self) -> dict[str, int | float]:
        """Compute the summary returned by GET /cctv."""
        items = self.extract_cctv_data()

        count = len(items)
        total_count = sum(item.total_count for item in items)
        average_count = round(total_count / count, 1) if count else 0.0

        summary = {
            "count": count,
            "total_count": total_count,
            "average_count": average_count,
        }

        print(f"Cctv data summary: {summary}")
        return summary


if __name__ == "__main__":
    service = CctvService()
    print(service.get_cctv_summary())
