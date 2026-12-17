import os
import unicodedata

import googlemaps

# 자치구별 대표 경찰서 (구 이름 → 관서명)
DISTRICT_POLICE_STATIONS = {
    "강남구": "강남", "강동구": "강동", "강북구": "강북", "강서구": "강서",
    "관악구": "관악", "광진구": "광진", "구로구": "구로", "금천구": "금천",
    "노원구": "노원", "도봉구": "도봉", "동대문구": "동대문", "동작구": "동작",
    "마포구": "마포", "서대문구": "서대문", "서초구": "서초", "성동구": "성동",
    "성북구": "성북", "송파구": "송파", "양천구": "양천", "영등포구": "영등포",
    "용산구": "용산", "은평구": "은평", "종로구": "종로", "중구": "중부",
    "중랑구": "중랑",
}
ADDRESS_PREFIXES = ("대한민국", "서울특별시")
TABLE_HEADERS = ("구", "경찰서", "위도", "경도", "주소")


def _display_width(text: str) -> int:
    """Korean (wide) characters take two terminal columns."""
    return sum(2 if unicodedata.east_asian_width(char) in ("W", "F") else 1 for char in text)


def _pad(text: str, width: int, center: bool = False) -> str:
    space = width - _display_width(text)
    if center:
        return " " * (space // 2) + text + " " * (space - space // 2)
    return text + " " * space


def _print_table(headers: tuple[str, ...], rows: list[tuple[str, ...]]) -> None:
    """Print rows as a box-drawn table with a line between every row."""
    widths = [max(_display_width(cell) for cell in column) + 2 for column in zip(headers, *rows)]

    def line(left: str, middle: str, right: str) -> str:
        return left + middle.join("─" * width for width in widths) + right

    def cells(row: tuple[str, ...], center: bool = False) -> str:
        return "│" + "│".join(" " + _pad(cell, width - 1, center) for cell, width in zip(row, widths)) + "│"

    print(line("┌", "┬", "┐"))
    print(cells(headers, center=True))
    for row in rows:
        print(line("├", "┼", "┤"))
        print(cells(row))
    print(line("└", "┴", "┘"))


class GMapService:
    def __init__(self):
        pass

    def extract_police_station(self) -> list[dict]:
        """Geocode each district's police station and print a table of their coordinates."""
        # 경찰서 위치 좌표 추출
        api_key = os.getenv("GOOGLE_MAP_API_KEY")
        if not api_key:
            raise RuntimeError("GOOGLE_MAP_API_KEY 환경변수가 설정되지 않았습니다.")
        gmaps = googlemaps.Client(key=api_key)

        stations = []
        for district, name in DISTRICT_POLICE_STATIONS.items():
            station_name = f"서울{name}경찰서"
            results = gmaps.geocode(station_name, language="ko")
            if not results:
                raise ValueError(f"{station_name}의 위치를 찾을 수 없습니다.")

            # '대한민국 서울특별시 강남구 ...' → '강남구 ...'
            address_parts = results[0].get("formatted_address", "").split()
            while address_parts and address_parts[0] in ADDRESS_PREFIXES:
                address_parts.pop(0)
            location = results[0]["geometry"]["location"]
            stations.append({
                "district": district,
                "station_name": station_name,
                "lat": location["lat"],
                "lng": location["lng"],
                "address": " ".join(address_parts),
            })

        _print_table(TABLE_HEADERS, [
            (station["district"], station["station_name"], str(round(station["lat"], 7)),
             str(round(station["lng"], 7)), station["address"])
            for station in stations
        ])
        return stations
