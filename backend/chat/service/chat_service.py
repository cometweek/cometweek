import csv
from pathlib import Path

from ..model.chat_model import ChatModel

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
CHAT_CSV_PATH = DATA_DIR / "chat.csv"


class ChatDataError(Exception):
    """Raised when the chat data cannot be read or processed."""


def _read_csv(csv_path: Path) -> list[dict[str, str]]:
    """Read a CSV file into a list of rows, raising ChatDataError on failure."""
    try:
        with csv_path.open("r", encoding="utf-8", newline="") as csv_file:
            return list(csv.DictReader(csv_file))
    except FileNotFoundError as error:
        raise ChatDataError(f"{csv_path.name} 파일을 찾을 수 없습니다.") from error
    except (OSError, UnicodeDecodeError, csv.Error) as error:
        raise ChatDataError(f"{csv_path.name} 파일을 읽을 수 없습니다: {error}") from error


class ChatService:
    """Loads chat data and runs its use cases."""

    def __init__(self):
        pass

    def extract_chat_data(self) -> list[ChatModel]:
        """Read chat.csv rows and convert each to a ChatModel."""
        rows = _read_csv(CHAT_CSV_PATH)

        # Missing columns (KeyError) and invalid values (ValueError)
        # are reported as data errors.
        try:
            items = [ChatModel.from_row(row) for row in rows]
        except (KeyError, ValueError) as error:
            raise ChatDataError(f"데이터를 변환할 수 없습니다: {error}") from error

        print(f"chat.csv 데이터 길이: {len(items)}")
        return items

    def get_chat_summary(self) -> dict[str, int | float]:
        """Compute the summary returned by GET /chat."""
        items = self.extract_chat_data()

        count = len(items)
        # TODO: 요약 값을 계산한다 (예: total_count = sum(item.total_count for item in items))

        summary = {
            "count": count,
            # TODO: 요약 항목을 추가한다 (예: "total_count": total_count,)
        }

        print(f"Chat data summary: {summary}")
        return summary


if __name__ == "__main__":
    service = ChatService()
    print(service.get_chat_summary())
