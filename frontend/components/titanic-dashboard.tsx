import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Ship } from "lucide-react";

const PIPELINE_STEPS = [
  "1. 데이터 탐색",
  "2. 전처리",
  "3. 모델 학습",
  "4. 생존 예측",
] as const;

type SummaryStat = {
  label: string;
  value: string | number;
};

type TitanicPayload = {
  summary_stats?: SummaryStat[];
};

const DEFAULT_SUMMARY_STATS: SummaryStat[] = [
  { label: "학습 데이터", value: 0 },
  { label: "테스트 데이터", value: 0 },
  { label: "학습 데이터 생존자", value: 0 },
  { label: "학습 데이터 생존율", value: 0 },
];

const MODEL_SCORES = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
] as const;

type Gender = "여성" | "남성";
type CabinClass = "1등석" | "2등석" | "3등석";

function predictDummySurvival(
  gender: Gender,
  age: number,
  cabinClass: CabinClass
): "생존" | "사망" {
  let score = 0;
  if (gender === "여성") score += 2;
  if (cabinClass === "1등석") score += 2;
  else if (cabinClass === "2등석") score += 1;
  if (age <= 14) score += 1;
  return score >= 2 ? "생존" : "사망";
}

export function TitanicDashboard() {
  const [activeStep, setActiveStep] = useState(0);
  const [summaryStats, setSummaryStats] = useState<SummaryStat[]>(
    DEFAULT_SUMMARY_STATS
  );
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [gender, setGender] = useState<Gender>("여성");
  const [age, setAge] = useState("25");
  const [cabinClass, setCabinClass] = useState<CabinClass>("1등석");
  const [prediction, setPrediction] = useState<"생존" | "사망">("생존");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchTitanicStats() {
      setStatsLoading(true);
      setStatsError(null);
      try {
        const response = await fetch("http://127.0.0.1:8080/titanic", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("타이타닉 데이터 요청 실패");
        }
        const data: TitanicPayload = await response.json();
        if (!Array.isArray(data.summary_stats) || data.summary_stats.length === 0) {
          throw new Error("잘못된 응답 형식");
        }
        setSummaryStats(data.summary_stats);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setStatsError("백엔드에서 타이타닉 요약 데이터를 불러오지 못했습니다.");
      } finally {
        if (!controller.signal.aborted) {
          setStatsLoading(false);
        }
      }
    }

    fetchTitanicStats();
    return () => controller.abort();
  }, []);

  function handlePredict(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAge = Number(age) || 0;
    setPrediction(predictDummySurvival(gender, parsedAge, cabinClass));
  }

  return (
    <section
      aria-label="타이타닉 생존자 예측 대시보드"
      className="w-full rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Ship className="size-7 shrink-0 text-foreground" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              타이타닉 생존자 예측
            </h2>
            <p className="text-xs text-muted-foreground">
              Titanic · Machine Learning Project
            </p>
          </div>
        </div>
        <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          실습 프로젝트 01
        </span>
      </header>

      <nav
        aria-label="머신러닝 단계"
        className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {PIPELINE_STEPS.map((step, index) => {
          const active = activeStep === index;
          return (
            <button
              key={step}
              type="button"
              onClick={() => setActiveStep(index)}
              className={`rounded-lg px-2 py-1.5 text-left text-xs font-medium transition-colors sm:text-center ${
                active
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              {step}
            </button>
          );
        })}
      </nav>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {summaryStats.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col justify-between rounded-xl border border-border bg-background/60 p-3.5"
          >
            <span className="text-xs text-muted-foreground">{label}</span>
            <strong className="mt-2 text-2xl font-bold tracking-tight">
              {statsLoading ? "..." : value}
            </strong>
          </div>
        ))}
      </div>

      {statsError && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {statsError}
        </p>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <section
          aria-label="알고리즘 성능 비교"
          className="rounded-xl border border-border bg-background/60 p-5"
        >
          <h3 className="text-base font-bold">알고리즘 성능 비교</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            정확도 · 예시 데이터
          </p>

          <ul className="mt-5 flex flex-col gap-4">
            {MODEL_SCORES.map(({ name, accuracy }) => (
              <li key={name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>{name}</span>
                  <span>{accuracy}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-slate-500 dark:bg-slate-400"
                    style={{ width: `${accuracy}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="나의 생존 가능성 예측"
          className="rounded-xl border border-border bg-background/60 p-5"
        >
          <h3 className="text-base font-bold">나의 생존 가능성 예측</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            내가 타이타닉에 탑승했다면?
          </p>

          <form onSubmit={handlePredict} className="mt-4 flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="titanic-gender"
                  className="text-xs font-medium text-muted-foreground"
                >
                  성별
                </label>
                <select
                  id="titanic-gender"
                  value={gender}
                  onChange={(event) => setGender(event.target.value as Gender)}
                  className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus:border-ring focus:outline-none"
                >
                  <option value="여성">여성</option>
                  <option value="남성">남성</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="titanic-age"
                  className="text-xs font-medium text-muted-foreground"
                >
                  나이
                </label>
                <input
                  id="titanic-age"
                  type="number"
                  min={0}
                  max={120}
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                  required
                  className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus:border-ring focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="titanic-cabin"
                  className="text-xs font-medium text-muted-foreground"
                >
                  객실 등급
                </label>
                <select
                  id="titanic-cabin"
                  value={cabinClass}
                  onChange={(event) =>
                    setCabinClass(event.target.value as CabinClass)
                  }
                  className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus:border-ring focus:outline-none"
                >
                  <option value="1등석">1등석</option>
                  <option value="2등석">2등석</option>
                  <option value="3등석">3등석</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-1 h-10 w-full rounded-lg bg-slate-700 text-sm font-medium text-white transition-colors hover:bg-slate-600 dark:bg-[#2a4365] dark:hover:bg-[#33527a]"
            >
              생존 예측하기
            </button>
          </form>

          <div className="mt-3 rounded-xl border border-border p-3 text-center">
            <p className="text-xs text-muted-foreground">예측 결과 예시</p>
            <p
              className={`mt-1 text-2xl font-bold ${
                prediction === "생존"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {prediction}
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}
