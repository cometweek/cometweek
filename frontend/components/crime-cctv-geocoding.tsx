import { Fragment, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

const PLACES_TEXT_SEARCH_URL =
  "https://developers.google.com/maps/documentation/places/web-service/text-search";
const GEOCODING_API_URL =
  "https://developers.google.com/maps/documentation/geocoding/overview";
const GOOGLE_MAPS_PRICING_URL =
  "https://developers.google.com/maps/billing-and-pricing/pricing";
const CRIME_STATISTICS_URL =
  "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/481.do";

const DATA_ROWS = [
  { name: "경찰서 명칭", example: "서울종로경찰서" },
  { name: "주소", example: "API 조회 결과" },
  { name: "위도", example: "API 조회 결과" },
  { name: "경도", example: "API 조회 결과" },
  { name: "자치구", example: "종로구" },
];

const TECH_ROWS = [
  { name: "Google Places API", role: "경찰서 이름으로 주소와 위치 검색" },
  { name: "Google Geocoding API", role: "주소를 위도·경도로 변환" },
  { name: "Pandas", role: "경찰서별 자료를 자치구별로 집계" },
  { name: "Folium", role: "분석 결과를 지도에 시각화" },
];

const FLOW_STEPS = [
  { step: "Extract", description: "범죄·CCTV·인구 자료 수집", highlighted: false },
  { step: "Preprocessing", description: "원본 데이터 전처리", highlighted: false },
  { step: "Geocoding", description: "Google Maps API로 경찰서 위치 조회", highlighted: true },
  { step: "Aggregation", description: "경찰서별 데이터를 자치구별로 집계", highlighted: true },
  { step: "Integration", description: "자치구명으로 세 자료 병합", highlighted: false },
  { step: "Analysis", description: "통계 및 상관관계 분석", highlighted: false },
  { step: "Optimization", description: "2027년 CCTV 최적 배분", highlighted: false },
  { step: "Visualization", description: "Folium 지도와 분석 결과 출력", highlighted: false },
];

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-foreground underline underline-offset-4"
    >
      {children}
    </a>
  );
}

function InfoTable({
  headers,
  rows,
}: {
  headers: [string, string];
  rows: [string, string][];
}) {
  return (
    <div className="overflow-hidden rounded-2xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            {headers.map((header) => (
              <th key={header} className="w-1/2 px-4 py-3 text-left font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, second]) => (
            <tr key={first} className="border-t">
              <td className="px-4 py-3">{first}</td>
              <td className="px-4 py-3">{second}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CrimeCctvGeocoding() {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">03 Geocoding API 실습 (선택)</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          PinkWink 실습처럼 경찰서별 범죄 자료에 경찰서 이름만 있다면 먼저 주소를
          찾고 자치구를 확인합니다. 주소를 위도와 경도로 바꾸는 과정을{" "}
          <strong className="text-foreground">지오코딩(Geocoding)</strong>이라고
          합니다. 이번 자료에는 이미 자치구가 있으므로 위치 조회를 건너뛰고
          04에서 전처리를 진행해도 됩니다.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">1. Google Maps API의 역할</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          이름만 알 때는{" "}
          <ExternalLink href={PLACES_TEXT_SEARCH_URL}>
            Places API의 Text Search
          </ExternalLink>
          로 주소와 좌표를 찾습니다. 주소가 있고 좌표가 필요할 때는{" "}
          <ExternalLink href={GEOCODING_API_URL}>Geocoding API</ExternalLink>를
          사용합니다. 검색 결과에 좌표가 있으면 다시 변환할 필요가 없습니다.
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <InfoTable
            headers={["데이터", "예시"]}
            rows={DATA_ROWS.map((row) => [row.name, row.example])}
          />
          <InfoTable
            headers={["기술", "역할"]}
            rows={TECH_ROWS.map((row) => [row.name, row.role])}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">2. 경찰서별 자료의 분석 흐름</h3>
        <div className="flex flex-col rounded-2xl border p-4">
          {FLOW_STEPS.map((item, index) => (
            <Fragment key={item.step}>
              {index > 0 && (
                <div className="grid grid-cols-2 py-1 text-muted-foreground">
                  <span />
                  <ArrowDown className="size-4 justify-self-center" />
                </div>
              )}
              <div
                className={cn(
                  "grid grid-cols-2 rounded-xl px-3 py-3 text-sm",
                  item.highlighted && "bg-emerald-950/50 text-emerald-300",
                )}
              >
                <span className="font-semibold">{item.step}</span>
                <span>{item.description}</span>
              </div>
            </Fragment>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border p-5">
        <h3 className="text-lg font-semibold">3. 실습 전 확인할 사항</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">집계 기준</strong> ·{" "}
          <ExternalLink href={CRIME_STATISTICS_URL}>서울시 5대 범죄 통계</ExternalLink>
          는 경찰관서 주소지 기준으로 자치구를 분류합니다. 경찰서 좌표를 실제 사건
          발생 위치로 해석하지 마세요. 외부 API를 연결하는 방법은 06의 Adapter
          설계에서 살펴봅니다.
        </p>
        <p className="text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">학생 결제 금지</strong> · 이 화면은
          API를 호출하지 않습니다. 학생은 결제 수단을 등록하지 않고 예시로
          학습합니다.
        </p>
        <p className="text-sm leading-7 text-muted-foreground">
          실제 연동에는 결제 설정이 필요합니다. Google 표준 종량제의 월 무료
          한도는 Geocoding 10,000건, Text Search Pro 5,000건입니다. 요청 필드에
          따라 요금 등급이 달라지고 한도 초과 시 비용이 발생하므로 강사는 실습
          전에 <ExternalLink href={GOOGLE_MAPS_PRICING_URL}>공식 요금표</ExternalLink>
          와 남은 사용량을 확인하세요.
        </p>
      </div>
    </section>
  );
}
