import { Fragment } from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FOLDER_TREE = `backend/
├─ main.py                     FastAPI 앱 · 라우터 등록 · CORS
└─ seoul/
   ├─ controller/              요청을 받고 결과를 HTTP 응답으로 바꿈
   │  ├─ seoul_controller.py   POST /seoul/simulation · 05 그래프
   │  └─ map_controller.py     GET /seoul/district-map
   ├─ service/                 데이터 읽기 · 지표 계산 · 응답 가공
   │  ├─ seoul_service.py      전송된 세션을 프로퍼티로 정리
   │  ├─ map_service.py        자치구 경계 · 5분위 색 · 지표
   │  ├─ district_comparison_service.py   Seaborn 그래프
   │  └─ gmap_service.py       03 Geocoding (Google Maps)
   ├─ model/                   요청·응답 구조와 자치구 엔티티
   │  ├─ allocation_request.py · allocation_result.py
   │  └─ seoul_model.py        _merge.csv 한 행 = 자치구 하나
   ├─ builder/
   │  └─ allocation_builder.py SeoulModel을 단계별로 조립
   ├─ strategy/                배분 알고리즘 (교체 가능)
   │  ├─ allocation_strategy.py   공통 틀
   │  └─ equal · proportional · weighted · greedy · integer_programming · genetic
   ├─ handler/                 배분 결과 검사 단계
   │  └─ budget · constraint · fairness · allocation
   └─ data/
      ├─ crime.csv · cctv.xlsx · population.csv   원본 (수정 금지)
      ├─ derived_data/         가공 결과 (_merge.csv 등)
      └─ geo_data/seoul.json   자치구 경계`;

const LAYER_ROWS = [
  {
    layer: "Controller",
    role: "요청 수신, Pydantic 검증, Service 호출, 예외를 HTTP 상태 코드로 변환",
    avoid: "계산과 데이터 가공",
  },
  {
    layer: "Service",
    role: "파일 읽기, 2021년 기준 정리, 지표·그래프 계산, 필요한 필드만 골라 응답 구성",
    avoid: "HTTP 세부 처리",
  },
  {
    layer: "Model",
    role: "요청·응답 구조와 snake_case 영문 필드 이름 정의",
    avoid: "파일 읽기와 계산",
  },
  {
    layer: "Builder",
    role: "자치구 엔티티(SeoulModel)를 단계별로 만들고 필수값(자치구명) 확인",
    avoid: "여러 행 집계",
  },
  {
    layer: "Strategy",
    role: "균등·비례·가중치·탐욕·정수계획법·유전 알고리즘 배분을 같은 틀로 교체",
    avoid: "입력 검증",
  },
  {
    layer: "Handler",
    role: "예산·최소/최대·형평성 조건을 차례로 검사",
    avoid: "배분 계산 자체",
  },
];

const FLOW_STEPS = [
  {
    where: "Frontend · 09 화면",
    what: "설정과 가중치를 정하고 전송 버튼 클릭",
    detail: "POST /seoul/simulation · AllocationRequest JSON",
    highlighted: false,
  },
  {
    where: "Controller · seoul_controller.py",
    what: "Pydantic으로 요청 검증",
    detail: "최소 > 최대, 없는 전략이면 422로 실패 처리",
    highlighted: false,
  },
  {
    where: "Service · SeoulService.load_session()",
    what: "요청 세션을 프로퍼티로 정리",
    detail: "가중치가 모두 0이면 400으로 실패 처리",
    highlighted: true,
  },
  {
    where: "Strategy → Handler (07·08에서 구현)",
    what: "선택한 전략으로 배분하고 조건을 차례로 검사",
    detail: "예산 · 자치구별 최소/최대 · 형평성",
    highlighted: true,
  },
  {
    where: "Service · build_result()",
    what: "화면에 필요한 필드만 골라 응답 구성",
    detail: "AllocationResult JSON (전략 이름, 가중치 비율)",
    highlighted: false,
  },
  {
    where: "Frontend · 09 화면",
    what: "응답 값으로 제목·설치 목표·결과 요약 갱신",
    detail: "실패 응답이면 오류 문구를 표시하고 성공 처리하지 않음",
    highlighted: false,
  },
];

const ENDPOINT_ROWS = [
  {
    endpoint: "GET /seoul/district-map",
    handler: "MapService.get_district_map()",
    response: "자치구 경계 · 5분위 색 · 지표 값",
  },
  {
    endpoint: "GET /seoul/district-comparison",
    handler: "DistrictComparisonService.get_comparison()",
    response: "그래프 목록 · 상관계수 설명",
  },
  {
    endpoint: "GET /seoul/district-comparison/charts/{key}.png",
    handler: "DistrictComparisonService.get_chart_png()",
    response: "그래프 PNG 이미지",
  },
  {
    endpoint: "POST /seoul/simulation",
    handler: "SeoulService.load_session() · build_result()",
    response: "정리된 세션 · 가중치 비율",
  },
];

const FIELD_MAPPING = [
  { google: "검색어 (서울종로경찰서)", ours: "station_name" },
  { google: "formatted_address", ours: "address (대한민국 서울특별시 제거)" },
  { google: "geometry.location.lat", ours: "latitude" },
  { google: "geometry.location.lng", ours: "longitude" },
  { google: "address의 첫 구 이름", ours: "district" },
];

const ADAPTER_CODE = `class GeocodingAdapter:          # Service가 의존하는 공통 틀
    def find_station(self, station_name: str) -> PoliceStation: ...

class GoogleMapsAdapter(GeocodingAdapter):   # 실제 API (결제 설정 필요)
    def find_station(self, station_name):
        result = self._client.geocode(station_name, language="ko")[0]
        return PoliceStation(
            station_name=station_name,
            address=strip_prefix(result["formatted_address"]),
            latitude=result["geometry"]["location"]["lat"],
            longitude=result["geometry"]["location"]["lng"],
        )

class CsvStationAdapter(GeocodingAdapter):   # 실습 기본값 (API 호출 없음)
    def find_station(self, station_name):
        row = self._frame.loc[station_name]   # data/police_station.csv
        return PoliceStation(station_name=station_name, address=row["주소"],
                             latitude=row["위도"], longitude=row["경도"])`;

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-black p-4 font-mono text-xs leading-6 text-neutral-200">
      {children}
    </pre>
  );
}

function SimpleTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr className="text-left">
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 font-semibold whitespace-nowrap">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t">
              {row.map((cell, index) => (
                <td
                  key={`${row[0]}-${index}`}
                  className={cn("px-4 py-3", index === 0 && "font-semibold whitespace-nowrap")}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CrimeCctvArchitecture() {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">06 프로젝트 아키텍처</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          05까지 살펴본 분석을 웹 서비스로 옮길 때 백엔드를 어떻게 나눌지 설계합니다.
          프론트엔드는 FastAPI만 호출하고, 데이터 읽기·분석·배분 계산은 백엔드 안에서
          계층을 나눠 처리합니다. 각 계층은 한 가지 책임만 맡습니다.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">1. 백엔드 폴더 설계안</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          자치구 분석 코드는 <code className="font-mono text-foreground">backend/seoul</code>{" "}
          아래에 계층별 폴더로 둡니다. 파일 이름은 snake_case, 클래스 이름은 파일
          이름을 PascalCase로 바꾼 이름입니다(예:{" "}
          <code className="font-mono text-foreground">map_service.py</code> →{" "}
          <code className="font-mono text-foreground">MapService</code>).
        </p>
        <CodeBlock>{FOLDER_TREE}</CodeBlock>
        <SimpleTable
          headers={["계층", "맡는 일", "하지 않는 일"]}
          rows={LAYER_ROWS.map((row) => [row.layer, row.role, row.avoid])}
        />
        <p className="text-sm leading-7 text-muted-foreground">
          strategy와 handler 폴더는 지금 클래스 틀만 있습니다. 어떤 디자인 패턴으로
          채울지는 07에서, 추가할 최적화 알고리즘은 08에서 다룹니다.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">2. 호출 흐름</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          09 화면에서 전송 버튼을 눌렀을 때 요청이 지나가는 순서입니다. 어느
          단계에서든 검증에 실패하면 백엔드가 4xx 응답을 보내고, 화면은 그 응답을
          실패로 처리합니다.
        </p>
        <div className="flex flex-col rounded-2xl border p-4">
          {FLOW_STEPS.map((step, index) => (
            <Fragment key={step.where}>
              {index > 0 && (
                <div className="flex justify-center py-1.5 text-muted-foreground">
                  <ArrowDown className="size-4" />
                </div>
              )}
              <div
                className={cn(
                  "grid grid-cols-1 gap-1 rounded-xl px-4 py-3 text-sm md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]",
                  step.highlighted && "bg-emerald-950/50",
                )}
              >
                <span
                  className={cn("font-semibold", step.highlighted && "text-emerald-300")}
                >
                  {step.where}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className={cn(step.highlighted && "text-emerald-300")}>
                    {step.what}
                  </span>
                  <span className="text-xs text-muted-foreground">{step.detail}</span>
                </span>
              </div>
            </Fragment>
          ))}
        </div>
        <p className="text-sm leading-7 text-muted-foreground">
          지금 연결된 엔드포인트는 다음과 같습니다. 화면은 이 응답 구조를 그대로
          사용하고, 필드 이름을 바꾸거나 계산하지 않습니다.
        </p>
        <SimpleTable
          headers={["엔드포인트", "처리하는 Service", "응답"]}
          rows={ENDPOINT_ROWS.map((row) => [row.endpoint, row.handler, row.response])}
        />
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border p-5">
        <h3 className="text-lg font-semibold">3. 03 선택 실습을 연결할 때 · Adapter</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          Google Maps API의 응답 형식은 우리가 정할 수 없습니다. Service가 Google 응답을
          직접 읽으면 API가 바뀌거나 다른 지도 서비스로 옮길 때 분석 코드까지 고쳐야
          합니다. <strong className="text-foreground">Adapter</strong>는 외부 응답을
          우리 모델(PoliceStation)로 바꿔 주는 중간 클래스입니다. Service는 Adapter의
          공통 틀만 알면 됩니다.
        </p>
        <SimpleTable
          headers={["Google 응답", "우리 필드"]}
          rows={FIELD_MAPPING.map((row) => [row.google, row.ours])}
        />
        <CodeBlock>{ADAPTER_CODE}</CodeBlock>
        <p className="text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">실습 기본값은 CsvStationAdapter</strong>{" "}
          · 이미 좌표를 조회해 둔{" "}
          <code className="font-mono text-foreground">data/police_station.csv</code>를
          읽으므로 API를 호출하지 않고 결제도 필요 없습니다. 강사가 실제 연동을 보여줄
          때만 GoogleMapsAdapter로 바꿉니다.
        </p>
        <p className="text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">API 키는 백엔드에만</strong> · 지금
          03 기능을 맡은{" "}
          <code className="font-mono text-foreground">gmap_service.py</code>는{" "}
          <code className="font-mono text-foreground">backend/.env</code>의{" "}
          <code className="font-mono text-foreground">GOOGLE_MAP_API_KEY</code>를
          읽습니다. 키를 프론트엔드 코드나 NEXT_PUBLIC 환경변수에 두지 마세요. 이
          서비스의 Google 호출 부분을 GoogleMapsAdapter로 옮기면 위 구조가 됩니다.
        </p>
      </div>
    </section>
  );
}
