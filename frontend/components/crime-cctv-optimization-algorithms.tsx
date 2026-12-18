import type { ReactNode } from "react";

const ALGORITHM_ROWS = [
  { name: "Equal Allocation", description: "균등 배분", level: "초급" },
  { name: "Proportional Allocation", description: "인구 및 지표 비례 배분", level: "초급" },
  { name: "Weighted Allocation", description: "복합 가중치 배분", level: "초급" },
  { name: "Greedy Algorithm", description: "추정되는 추가 효과가 가장 큰 곳부터 배분", level: "중급" },
  { name: "Integer Programming", description: "정수 단위의 제약조건 기반 최적화", level: "중급" },
  { name: "Genetic Algorithm", description: "복수의 목적을 고려한 탐색", level: "고급" },
];

/** 수식 글자: 변수는 기울임 세리프체 */
function MathVar({ children }: { children: ReactNode }) {
  return <i className="font-serif">{children}</i>;
}

/** 위아래 범위가 붙은 Σ 기호 (i = 1 ~ 25) */
function Sigma() {
  return (
    <span className="inline-flex flex-col items-center align-middle leading-none">
      <span className="text-[10px]">25</span>
      <span className="text-3xl leading-none">∑</span>
      <span className="text-[10px]">
        <MathVar>i</MathVar> = 1
      </span>
    </span>
  );
}

function FormulaCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border p-5">
      <p className="text-sm font-semibold">{title}</p>
      {children}
    </div>
  );
}

export function CrimeCctvOptimizationAlgorithms() {
  return (
    <section className="flex flex-col gap-8">
      <h2 className="text-xl font-bold">08 Strategy 패턴에 추가할 최적화 알고리즘</h2>

      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr className="text-left">
                <th className="px-4 py-3 font-semibold whitespace-nowrap">알고리즘</th>
                <th className="px-4 py-3 font-semibold">설명</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">난이도</th>
              </tr>
            </thead>
            <tbody>
              {ALGORITHM_ROWS.map((row) => (
                <tr key={row.name} className="border-t">
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">{row.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.description}</td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">{row.level}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-1 text-sm leading-7">
          <p className="font-semibold">
            이번 수업의 핵심 알고리즘으로 정수계획법(Integer Programming)을 추천합니다.
          </p>
          <p className="text-muted-foreground">
            CCTV는 한 대씩 설치해야 하고, 전체 1,000대와 자치구별 배분 한도를 동시에 지켜야
            하기 때문입니다.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t pt-8">
        <h3 className="text-lg font-semibold">수학적 최적화 모델</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          서울시 25개 자치구에 추가로 설치할 CCTV 대수를 각각{" "}
          <MathVar>
            x<sub>1</sub>, x<sub>2</sub>, …, x<sub>25</sub>
          </MathVar>
          로 정의합니다.
        </p>

        <FormulaCard title="제약조건">
          <div className="flex flex-col items-center gap-5 py-2 font-serif text-lg">
            <p className="flex items-center gap-2">
              <Sigma />
              <span>
                <MathVar>
                  x<sub>i</sub>
                </MathVar>{" "}
                = 1000
              </span>
            </p>
            <p>
              10 ≤{" "}
              <MathVar>
                x<sub>i</sub>
              </MathVar>{" "}
              ≤ 150,&nbsp;&nbsp;&nbsp;
              <MathVar>
                x<sub>i</sub>
              </MathVar>{" "}
              ∈ ℤ
            </p>
          </div>
        </FormulaCard>

        <FormulaCard title="목적함수">
          <div className="flex items-center justify-center gap-3 py-2 font-serif text-lg">
            <span>Maximize</span>
            <Sigma />
            <MathVar>
              f<sub>i</sub>(x<sub>i</sub>)
            </MathVar>
          </div>
          <p className="text-sm text-muted-foreground">
            실습에서는{" "}
            <MathVar>
              f<sub>i</sub>(x<sub>i</sub>)
            </MathVar>
            를 05의 구별 치안 수요 점수에 추가 설치 대수를 곱한 값으로 둡니다.
          </p>
        </FormulaCard>

        <p className="text-sm leading-7">
          이 기준에서는 25개 구에 10대씩 먼저 배분하고 남은 750대를 수요 점수가 높은 구부터
          150대 한도까지 채우면 됩니다. 이 점수는 배분 우선순위를 나타냅니다. 실제 범죄 감소
          효과는 별도의 검증이 필요합니다.
        </p>
      </div>
    </section>
  );
}
