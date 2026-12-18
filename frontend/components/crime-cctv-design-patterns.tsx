import { cn } from "@/lib/utils";

type Priority = "필수" | "추천" | "확장";

const PRIORITY_STYLES: Record<Priority, string> = {
  필수: "bg-emerald-300 text-neutral-900",
  추천: "bg-sky-300 text-neutral-900",
  확장: "bg-muted text-foreground",
};

const PATTERN_ROWS: { pattern: string; target: string; priority: Priority }[] = [
  { pattern: "Strategy", target: "CCTV 배분 알고리즘 교체", priority: "필수" },
  { pattern: "Builder", target: "자치구 데이터(SeoulModel) 단계별 생성", priority: "필수" },
  { pattern: "Factory Method", target: "선택한 배분 전략 객체 생성", priority: "필수" },
  { pattern: "Chain of Responsibility", target: "예산·최소/최대·형평성 조건 순차 검사", priority: "추천" },
  { pattern: "Facade", target: "시뮬레이션 요청 처리 창구 단일화", priority: "추천" },
  { pattern: "Template Method", target: "범죄·CCTV·인구 데이터 전처리 순서 통일", priority: "추천" },
  { pattern: "Adapter", target: "Geocoding API 응답을 경찰서 위치로 변환", priority: "확장" },
  { pattern: "Proxy (캐시)", target: "자치구 비교 그래프 재사용", priority: "확장" },
  { pattern: "Observer", target: "배분 결과 변경 시 지도·그래프 갱신", priority: "확장" },
];

const COMBINED_STRUCTURE = `POST /seoul/simulation
  └─ seoul_controller.py           요청 검증 (Pydantic)
       └─ SeoulService             ◀ Facade · 진입점 하나
            ├─ AllocationBuilder   ◀ Builder · _merge.csv → SeoulModel × 25
            ├─ StrategyFactory     ◀ Factory · "weighted" → WeightedStrategy
            │    └─ Strategy.allocate(districts, session)
            │                      ◀ Strategy · 구별 신규 설치 대수
            ├─ BudgetHandler       ◀ Chain of Responsibility
            │    → ConstraintHandler → FairnessHandler → AllocationHandler
            └─ build_result()      → AllocationResult JSON`;

const COMBINATION_ROLES = [
  { pattern: "Builder", question: "무엇을 배분하나?", answer: "25개 자치구 엔티티를 만든다" },
  { pattern: "Factory", question: "어떤 방법으로?", answer: "고른 전략 객체를 만든다" },
  { pattern: "Strategy", question: "어떻게 나누나?", answer: "구별 설치 대수를 계산한다" },
  { pattern: "Chain", question: "조건에 맞나?", answer: "예산·최소/최대·형평성을 차례로 검사한다" },
  { pattern: "Facade", question: "어디서 부르나?", answer: "Controller는 SeoulService 하나만 안다" },
];

const COLUMN_MAPPING = [
  { column: "구분", method: ".district()", property: "district", required: "필수" },
  { column: "cctv", method: ".cctv_count()", property: "cctv_count", required: "선택 (기본 0)" },
  { column: "범죄", method: ".crime_count()", property: "crime_count", required: "선택 (기본 0)" },
  { column: "검거", method: ".arrest_count()", property: "arrest_count", required: "선택 (기본 0)" },
  { column: "인구수", method: ".population()", property: "population", required: "선택 (기본 0)" },
  { column: "위도", method: ".latitude()", property: "latitude", required: "선택 (기본 0.0)" },
  { column: "경도", method: ".longitude()", property: "longitude", required: "선택 (기본 0.0)" },
];

const WITHOUT_BUILDER = `model = SeoulModel()
model.cctv_count = 7364
model.crime_count = 6146
model.arrest_count = 4397
# district를 깜빡해도 오류 없이 지나간다 → 이름 없는 자치구가 섞인다`;

const WITH_BUILDER = `frame = pd.read_csv(MERGE_PATH, encoding="utf-8-sig")

districts = [
    AllocationBuilder()
    .district(row["구분"])
    .cctv_count(int(row["cctv"]))
    .crime_count(int(row["범죄"]))
    .arrest_count(int(row["검거"]))
    .population(int(row["인구수"]))
    .latitude(float(row["위도"]))
    .longitude(float(row["경도"]))
    .build()
    for _, row in frame.iterrows()
]
# len(districts) == 25, districts[0].district == "강남구"

AllocationBuilder().cctv_count(7364).build()
# ValueError: district(구분)는 필수입니다.`;

function CodeBlock({ title, children }: { title: string; children: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">{title}</p>
      <pre className="overflow-x-auto rounded-xl bg-black p-4 font-mono text-xs leading-6 text-neutral-200">
        {children}
      </pre>
    </div>
  );
}

export function CrimeCctvDesignPatterns() {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">07 추천 디자인 패턴</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          06에서 나눈 계층을 어떤 디자인 패턴으로 채울지 정합니다.{" "}
          <strong className="text-foreground">필수</strong>는 배분 시뮬레이션이
          동작하는 데 꼭 필요한 패턴, <strong className="text-foreground">추천</strong>
          은 코드가 커질 때 유지보수를 돕는 패턴,{" "}
          <strong className="text-foreground">확장</strong>은 선택 실습이나 이후 기능에서
          쓰는 패턴입니다.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">1. 추천 디자인 패턴 목록</h3>
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr className="text-left">
                <th className="px-4 py-3 font-semibold whitespace-nowrap">디자인 패턴</th>
                <th className="px-4 py-3 font-semibold">적용 대상</th>
                <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">
                  우선순위
                </th>
              </tr>
            </thead>
            <tbody>
              {PATTERN_ROWS.map((row) => (
                <tr key={row.pattern} className="border-t">
                  <td className="px-4 py-3.5 font-semibold whitespace-nowrap">{row.pattern}</td>
                  <td className="px-4 py-3.5">{row.target}</td>
                  <td className="px-4 py-3.5 text-center">
                    <span
                      className={cn(
                        "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
                        PRIORITY_STYLES[row.priority],
                      )}
                    >
                      {row.priority}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">2. 디자인 패턴 결합 구조</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          필수·추천 패턴은 따로 쓰이지 않고 전송 요청 하나를 처리하는 흐름 안에서
          맞물립니다. ◀ 표시가 각 단계에 쓰인 패턴입니다.
        </p>
        <pre className="overflow-x-auto rounded-xl bg-black p-4 font-mono text-xs leading-6 text-neutral-200">
          {COMBINED_STRUCTURE}
        </pre>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {COMBINATION_ROLES.map((role) => (
            <div key={role.pattern} className="flex flex-col gap-1.5 rounded-xl border p-4">
              <p className="text-xs font-semibold text-emerald-300">{role.pattern}</p>
              <p className="font-semibold">{role.question}</p>
              <p className="text-xs leading-5 text-muted-foreground">{role.answer}</p>
            </div>
          ))}
        </div>
        <p className="text-sm leading-7 text-muted-foreground">
          새 배분 알고리즘을 추가할 때는 Strategy 클래스 하나와 Factory 등록 한 줄만
          바꿉니다. 검사 조건을 추가할 때도 Handler를 체인에 하나 끼우면 되고, Controller와
          화면은 고치지 않습니다.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border p-5">
        <h3 className="text-lg font-semibold">3. Builder 패턴 적용 예시</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          <code className="font-mono text-foreground">builder/allocation_builder.py</code>
          는 <code className="font-mono text-foreground">_merge.csv</code>의 한글 컬럼을
          SeoulModel의 영문 프로퍼티로 옮깁니다. 컬럼 이름이 영문으로 바뀌는 곳이 Builder
          한 곳이므로 다른 코드는 한글 컬럼을 몰라도 됩니다.
        </p>
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr className="text-left">
                <th className="px-4 py-3 font-semibold whitespace-nowrap">_merge.csv 컬럼</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Builder 메서드</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">SeoulModel 프로퍼티</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">값</th>
              </tr>
            </thead>
            <tbody>
              {COLUMN_MAPPING.map((row) => (
                <tr key={row.column} className="border-t">
                  <td className="px-4 py-2.5">{row.column}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{row.method}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{row.property}</td>
                  <td className="px-4 py-2.5">{row.required}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CodeBlock title="Builder 없이 만들 때">{WITHOUT_BUILDER}</CodeBlock>
          <CodeBlock title="Builder로 25개 구 만들기">{WITH_BUILDER}</CodeBlock>
        </div>
        <p className="text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">build()에서 한 번에 검사</strong> · 메서드를
          이어 부른 순서와 상관없이 마지막 build()가 필수값을 확인합니다. 자치구명이 없으면
          ValueError가 나므로 이름 없는 자치구가 Strategy로 넘어가지 않습니다. 이렇게 만든
          25개 SeoulModel이 2번 구조에서 Strategy.allocate()의 입력이 됩니다.
        </p>
      </div>
    </section>
  );
}
