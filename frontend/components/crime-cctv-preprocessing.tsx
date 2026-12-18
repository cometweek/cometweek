const SUMMARY_STATS = [
  { label: "공통 기준연도", value: "2021년" },
  { label: "병합 결과", value: "25개 구" },
  { label: "누락된 구", value: "0개" },
  { label: "중복된 구", value: "0개" },
];

const SOURCE_ROWS = [
  {
    source: "범죄",
    rows: "125행",
    region_column: "시군구",
    method: "자치구별 5개 범죄 유형을 열로 펼치고 발생·검거 건수를 구분합니다.",
  },
  {
    source: "CCTV",
    rows: "25행",
    region_column: "구분",
    method: "'계'와 하단 주석을 제외하고 2021년 누적 설치 대수만 남깁니다.",
  },
  {
    source: "인구",
    rows: "26행",
    region_column: "구명",
    method: "서울시 합계 '계'를 빼고 자치구별 인구수 25개를 남깁니다.",
  },
];

const MERGE_EXAMPLE = [
  { label: "발생", value: "4,714건" },
  { label: "검거", value: "3,266건" },
  { label: "CCTV", value: "2,520대" },
  { label: "인구", value: "663,965명" },
];

const INDICATORS = [
  {
    title: "CCTV 밀도",
    formula: "설치 대수 ÷ 인구 × 1,000",
    example: "송파구 · 인구 1천 명당 3.80대",
  },
  {
    title: "범죄 발생률",
    formula: "발생 건수 ÷ 인구 × 10,000",
    example: "송파구 · 인구 1만 명당 71.00건",
  },
  {
    title: "전체 검거율",
    formula: "검거 건수 합 ÷ 발생 건수 합 × 100",
    example: "송파구 · 3,266 ÷ 4,714 × 100 ≈ 69.28%",
  },
  {
    title: "유형별 발생 지수",
    formula: "발생 건수 ÷ 해당 유형의 25개 구 최댓값",
    example: "송파구 · 강도 7건 ÷ 25건 = 0.28",
  },
];

export function CrimeCctvPreprocessing() {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">04 데이터 진단 및 전처리</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {SUMMARY_STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-2 rounded-xl border p-4">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-lg font-bold">{stat.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">1. 자료마다 한 행이 뜻하는 범위 맞추기</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          02의 세 파일에서 공통으로 제공하는 가장 최근 연도인 2021년을 선택합니다.
          범죄 자료를 그대로 병합하면 같은 구의 인구와 CCTV 대수가 다섯 번씩
          반복됩니다. 먼저 자치구당 한 행으로 정리하세요.
        </p>
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr className="text-left">
                <th className="px-4 py-3 font-semibold whitespace-nowrap">자료</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">대상</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">지역 열</th>
                <th className="px-4 py-3 font-semibold">처리 방법</th>
              </tr>
            </thead>
            <tbody>
              {SOURCE_ROWS.map((row) => (
                <tr key={row.source} className="border-t">
                  <td className="px-4 py-3 whitespace-nowrap">{row.source}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{row.rows}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{row.region_column}</td>
                  <td className="px-4 py-3">{row.method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">2. 병합 전에 결측과 중복 확인하기</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          세 자료의 지역 열을 district로 통일하고 양끝 공백을 지웁니다. 숫자에
          쉼표가 있으면 제거한 뒤 숫자형으로 변환합니다. 빈칸은 0건과 구분하고,
          같은 구와 범죄 유형이 두 번 나오면 원본을 확인합니다.
        </p>
        <p className="text-sm leading-7 text-muted-foreground">
          전체 범죄 자료에서 발견한 빈칸 3개는 2017년과 2020년에 있습니다.
          2021년에는 25개 구 모두 5개 유형의 발생·검거 건수가 있어 값을 대체하지
          않았습니다.
        </p>
        <div className="flex flex-col gap-4 rounded-2xl border p-5">
          <div className="flex flex-col gap-1">
            <p className="font-semibold">병합 예시 · 송파구</p>
            <p className="text-sm text-muted-foreground">
              강간·강제추행 247건 + 강도 7건 + 살인 3건 + 절도 2,024건 + 폭력 2,433건
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {MERGE_EXAMPLE.map((item) => (
              <div key={item.label} className="flex flex-col gap-1">
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="font-bold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">3. 05에서 비교할 지표 만들기</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {INDICATORS.map((indicator) => (
            <div key={indicator.title} className="flex flex-col gap-1.5 rounded-xl border p-4">
              <p className="font-semibold">{indicator.title}</p>
              <p className="text-sm font-semibold">{indicator.formula}</p>
              <p className="text-sm text-muted-foreground">{indicator.example}</p>
            </div>
          ))}
        </div>
        <p className="text-sm leading-7 text-muted-foreground">
          발생 지수는 범죄 유형별 규모 차이를 줄이기 위한 값입니다. 인구를 반영한
          발생률과 구분하세요. 검거율은 발생 건수가 0이면 계산하지 않고, 100%를
          넘더라도 원래 값을 보존합니다.
        </p>
      </div>
    </section>
  );
}
