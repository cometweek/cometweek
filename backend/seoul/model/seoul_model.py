class SeoulModel:
    """One row of derived_data/_merge.csv (구분, cctv, 범죄, 검거, 인구수, 위도, 경도)."""

    def __init__(self):
        self._district: str = ""          # 구분
        self._cctv_count: int = 0         # cctv
        self._crime_count: int = 0        # 범죄
        self._arrest_count: int = 0       # 검거
        self._population: int = 0         # 인구수
        self._latitude: float = 0.0       # 위도
        self._longitude: float = 0.0      # 경도

    @property
    def district(self) -> str:
        return self._district

    @district.setter
    def district(self, value: str) -> None:
        self._district = value

    @property
    def cctv_count(self) -> int:
        return self._cctv_count

    @cctv_count.setter
    def cctv_count(self, value: int) -> None:
        self._cctv_count = value

    @property
    def crime_count(self) -> int:
        return self._crime_count

    @crime_count.setter
    def crime_count(self, value: int) -> None:
        self._crime_count = value

    @property
    def arrest_count(self) -> int:
        return self._arrest_count

    @arrest_count.setter
    def arrest_count(self, value: int) -> None:
        self._arrest_count = value

    @property
    def population(self) -> int:
        return self._population

    @population.setter
    def population(self, value: int) -> None:
        self._population = value

    @property
    def latitude(self) -> float:
        return self._latitude

    @latitude.setter
    def latitude(self, value: float) -> None:
        self._latitude = value

    @property
    def longitude(self) -> float:
        return self._longitude

    @longitude.setter
    def longitude(self, value: float) -> None:
        self._longitude = value
