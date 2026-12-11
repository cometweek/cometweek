import math
import re


class Passenger:
    def __init__(
        self,
        passenger_id: int | None = None,
        survived: int | None = None,
        pclass: int | None = None,
        name: str | None = None,
        gender: str | None = None,
        age: float | None = None,
        sibsp: int | None = None,
        parch: int | None = None,
        ticket: str | None = None,
        fare: float | None = None,
        cabin: str | None = None,
        embarked: str | None = None,
    ) -> None:
        self.passenger_id = passenger_id
        self.survived = survived
        self.pclass = pclass
        self.name = name
        self.gender = gender
        self.age = age
        self.sibsp = sibsp
        self.parch = parch
        self.ticket = ticket
        self.fare = fare
        self.cabin = cabin
        self.embarked = embarked

    def encode_gender(self) -> int | None:
        if self.gender is None:
            return None

        gender_map: dict[str, int] = {
            "male": 1,
            "female": 2,
        }
        normalized_gender = self.gender.strip().lower()
        if normalized_gender not in gender_map:
            raise ValueError(f"Unsupported gender value: {self.gender}")

        return gender_map[normalized_gender]

    def encode_embarked(self) -> int:
        if self.embarked is None or not self.embarked.strip():
            return 1

        embarked_map: dict[str, int] = {
            "S": 1,
            "C": 2,
            "Q": 3,
        }
        normalized_embarked = self.embarked.strip().upper()
        if normalized_embarked not in embarked_map:
            raise ValueError(f"Unsupported embarked value: {self.embarked}")

        return embarked_map[normalized_embarked]

    def encode_fare(self, lower_bound: float, upper_bound: float) -> int:
        if lower_bound >= upper_bound:
            raise ValueError("lower_bound must be less than upper_bound")

        if self.fare is None or math.isnan(self.fare):
            return 3

        if self.fare < 0:
            raise ValueError(f"Unsupported fare value: {self.fare}")

        if self.fare >= upper_bound:
            return 1
        if self.fare >= lower_bound:
            return 2
        return 3

    def encode_age(self) -> int:
        if self.age is None or math.isnan(self.age):
            return 0

        if self.age < 0:
            raise ValueError(f"Unsupported age value: {self.age}")

        if self.age < 13:
            return 1
        if self.age < 20:
            return 2
        if self.age < 40:
            return 3
        if self.age < 65:
            return 4
        return 5

    def encode_title(self) -> int:
        default_title_code = 6
        if not self.name or not isinstance(self.name, str):
            return default_title_code

        title_match = re.search(r",\s*([^\.,]+)\.", self.name)
        if title_match is None:
            return default_title_code

        normalized_title = title_match.group(1).strip().lower()
        if not normalized_title:
            return default_title_code

        title_map: dict[str, int] = {
            "mr": 1,
            "miss": 2,
            "mrs": 3,
            "master": 4,
            "mlle": 5,
            "mme": 5,
            "ms": 5,
            "lady": 5,
            "sir": 5,
            "the countess": 5,
            "dona": 5,
            "major": 6,
            "col": 6,
            "dr": 6,
            "rev": 7,
            "don": 7,
            "capt": 7,
            "jonkheer": 7,
        }
        return title_map.get(normalized_title, default_title_code)

