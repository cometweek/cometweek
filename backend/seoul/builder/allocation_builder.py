from ..model.seoul_model import SeoulModel


class AllocationBuilder:
    """Build a SeoulModel step by step: AllocationBuilder().district("강남구").cctv_count(7364)...build()."""

    def __init__(self):
        self._model = SeoulModel()

    def district(self, value: str) -> "AllocationBuilder":
        self._model.district = value
        return self

    def cctv_count(self, value: int) -> "AllocationBuilder":
        self._model.cctv_count = value
        return self

    def crime_count(self, value: int) -> "AllocationBuilder":
        self._model.crime_count = value
        return self

    def arrest_count(self, value: int) -> "AllocationBuilder":
        self._model.arrest_count = value
        return self

    def population(self, value: int) -> "AllocationBuilder":
        self._model.population = value
        return self

    def latitude(self, value: float) -> "AllocationBuilder":
        self._model.latitude = value
        return self

    def longitude(self, value: float) -> "AllocationBuilder":
        self._model.longitude = value
        return self

    def build(self) -> SeoulModel:
        """Return the finished model. 구분(district) is required because every row is keyed by it."""
        if not self._model.district:
            raise ValueError("district(구분)는 필수입니다.")
        return self._model
