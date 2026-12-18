"use client";

import { useState, type FormEvent } from "react";
import {
  ChartNoAxesColumnIncreasing,
  RotateCcw,
  Route,
  Send,
  SlidersHorizontal,
} from "lucide-react";
import { buildApiUrl } from "@/lib/api";
import { cn } from "@/lib/utils";
import { CrimeCctvChartGroup } from "@/components/crime-cctv-district-comparison";
import { CrimeCctvDistrictMap } from "@/components/crime-cctv-district-map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STRATEGY_OPTIONS = [
  { value: "integer_programming", label: "정수계획법" },
  { value: "proportional", label: "비례 배분" },
  { value: "weighted", label: "가중치 배분" },
  { value: "greedy", label: "탐욕 알고리즘" },
  { value: "equal", label: "균등 배분" },
  { value: "genetic", label: "유전 알고리즘" },
];

const DISTRICT_COUNT = 25;

type SimulationSettings = {
  year: number;
  target_count: number;
  min_per_district: number;
  max_per_district: number;
  strategy: string;
};

const DEFAULT_SETTINGS: SimulationSettings = {
  year: 2027,
  target_count: 1000,
  min_per_district: 10,
  max_per_district: 150,
  strategy: "integer_programming",
};

type SliderKey = "target_count" | "min_per_district" | "max_per_district";

const SLIDER_FIELDS: {
  key: SliderKey;
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  { key: "target_count", label: "신규 설치 목표(대)", min: 100, max: 4000, step: 50 },
  { key: "min_per_district", label: "자치구별 최소(대)", min: 0, max: 100, step: 1 },
  { key: "max_per_district", label: "자치구별 최대(대)", min: 10, max: 200, step: 5 },
];

type MetricWeights = {
  crime_count: number;
  crime_per_10k: number;
  arrest_count: number;
  cctv_count: number;
  population: number;
};

const DEFAULT_WEIGHTS: MetricWeights = {
  crime_count: 50,
  crime_per_10k: 50,
  arrest_count: 50,
  cctv_count: 50,
  population: 50,
};

/** POST /seoul/simulation 요청 본문 (backend AllocationRequest) */
type SimulationRequest = SimulationSettings & { weights: MetricWeights };

type WeightShare = { key: string; label: string; weight: number; share: number };

type DistrictAllocation = {
  rank: number;
  district_name: string;
  existing_cctv: number;
  new_cctv: number;
  total_cctv: number;
  current_arrest_rate: number;
  expected_arrest_rate: number;
  fill_color: string;
  ratio: number;
};

/** POST /seoul/simulation 응답 (backend AllocationResult) */
type SimulationResponse = SimulationSettings & {
  strategy_label: string;
  weight_shares: WeightShare[];
  current_arrest_rate: number;
  expected_arrest_rate: number;
  expected_additional_arrests: number;
  allocations: DistrictAllocation[];
  model_note: string;
};

const VIEW_TABS = [
  { key: "map", label: "자치구 지도" },
  { key: "correlation", label: "범죄 상관관계" },
  { key: "heatmap", label: "유형별 히트맵" },
] as const;

type ViewKey = (typeof VIEW_TABS)[number]["key"];

/** FastAPI 오류 응답(detail: 문자열 또는 검증 오류 목록)을 화면 문구로 바꾼다. */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as {
      detail?: string | { msg: string }[];
    };
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail) && body.detail.length > 0) {
      return body.detail.map((item) => item.msg).join(" ");
    }
  } catch {
    // 본문이 JSON이 아니면 아래 기본 문구를 쓴다.
  }
  return `전송에 실패했습니다. (${response.status})`;
}

export function CrimeCctvFoliumMap() {
  const [draft, setDraft] = useState(DEFAULT_SETTINGS);
  const [applied, setApplied] = useState(DEFAULT_SETTINGS);
  const [result, setResult] = useState<SimulationResponse | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState<ViewKey>("map");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSending(true);
    const payload: SimulationRequest = { ...draft, weights: DEFAULT_WEIGHTS };
    try {
      const response = await fetch(buildApiUrl("/seoul/simulation"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        setResult(null);
        setError(await readErrorMessage(response));
        return;
      }
      const data = (await response.json()) as SimulationResponse;
      setResult(data);
      setApplied({
        year: data.year,
        target_count: data.target_count,
        min_per_district: data.min_per_district,
        max_per_district: data.max_per_district,
        strategy: data.strategy,
      });
    } catch {
      setResult(null);
      setError("백엔드 서버에 연결하지 못했습니다.");
    } finally {
      setIsSending(false);
    }
  };

  const handleReset = () => {
    setDraft(DEFAULT_SETTINGS);
    setApplied(DEFAULT_SETTINGS);
    setResult(null);
    setError("");
  };

  const handleSliderChange = (key: SliderKey, value: number) => {
    setDraft((previous) => {
      const next = { ...previous, [key]: value };
      // 최소가 최대를 넘지 않도록 반대쪽 값을 함께 맞춘다.
      if (key === "min_per_district" && value > next.max_per_district) {
        next.max_per_district = value;
      }
      if (key === "max_per_district" && value < next.min_per_district) {
        next.min_per_district = value;
      }
      return next;
    });
  };

  // 숫자 입력 중에는 값만 바꾸고, 칸을 벗어날 때 범위와 최소·최대 관계를 맞춘다.
  const handleNumberInput = (key: SliderKey, value: number) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
  };

  const handleNumberCommit = (key: SliderKey, min: number, max: number) => {
    handleSliderChange(key, Math.min(max, Math.max(min, draft[key])));
  };

  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-xl font-bold">09 Folium 지도 시각화</h2>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-2xl border bg-background p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="flex items-center gap-2 font-semibold">
              <SlidersHorizontal className="size-4" />
              시뮬레이션 설정
            </h3>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">
              입력 예시
            </span>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={handleReset}>
              <RotateCcw />
              초기화
            </Button>
            <Button
              type="submit"
              disabled={isSending}
              className="bg-emerald-300 text-neutral-900 hover:bg-emerald-300/80"
            >
              <Send />
              {isSending ? "전송 중..." : "전송"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:grid-cols-[110px_repeat(3,minmax(0,1fr))_180px]">
          <div className="flex flex-col gap-2">
            <Label htmlFor="simulation-year" className="text-sm font-semibold">
              배분 연도
            </Label>
            <Input
              id="simulation-year"
              type="number"
              min={2000}
              max={2100}
              required
              value={draft.year}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, year: Number(event.target.value) }))
              }
              className="h-10"
            />
          </div>

          {SLIDER_FIELDS.map(({ key, label, min, max, step }) => (
            <div key={key} className="flex flex-col gap-3">
              <Label htmlFor={`simulation-${key}`} className="text-sm font-semibold">
                {label}
              </Label>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={draft[key]}
                onChange={(event) => handleSliderChange(key, Number(event.target.value))}
                aria-label={`${label} 막대`}
                className="h-2 w-full cursor-pointer accent-emerald-300"
              />
              <Input
                id={`simulation-${key}`}
                type="number"
                min={min}
                max={max}
                step={step}
                value={draft[key]}
                onChange={(event) => handleNumberInput(key, Number(event.target.value))}
                onBlur={() => handleNumberCommit(key, min, max)}
                className="h-10"
              />
            </div>
          ))}

          <div className="flex flex-col gap-2">
            <Label htmlFor="simulation-strategy" className="text-sm font-semibold">
              배분 전략
            </Label>
            <Select
              items={STRATEGY_OPTIONS}
              value={draft.strategy}
              onValueChange={(value) => {
                if (typeof value === "string") {
                  setDraft((previous) => ({ ...previous, strategy: value }));
                }
              }}
            >
              <SelectTrigger id="simulation-strategy" className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STRATEGY_OPTIONS.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="text-xs leading-5 text-muted-foreground">
          서울 {DISTRICT_COUNT}개 구 · 전송하면 예상 검거율이 가장 높아지도록 구별 신규 CCTV를
          배분해 아래 표와 지도에 표시합니다. 검거율 효과는 인구 1천 명당 CCTV와 검거율의 로그
          회귀로 가정한 실습용 추정치입니다.
        </p>

        {result && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="font-semibold">
                {result.year}년 · {result.strategy_label} ·{" "}
                {result.target_count.toLocaleString("ko-KR")}대 (구별{" "}
                {result.min_per_district}~{result.max_per_district}대)
              </p>
              <p>
                서울 예상 검거율 {result.current_arrest_rate.toFixed(2)}% →{" "}
                <strong>{result.expected_arrest_rate.toFixed(2)}%</strong>{" "}
                <span className="text-muted-foreground">
                  (+
                  {(result.expected_arrest_rate - result.current_arrest_rate).toFixed(2)}
                  %p)
                </span>
              </p>
            </div>
            <div className="max-h-80 overflow-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted">
                  <tr className="text-left">
                    <th className="px-4 py-3 font-semibold">순위</th>
                    <th className="px-4 py-3 font-semibold">자치구</th>
                    <th className="px-4 py-3 font-semibold">현재 CCTV</th>
                    <th className="px-4 py-3 font-semibold">신규 배분</th>
                    <th className="px-4 py-3 font-semibold">예상 검거율</th>
                  </tr>
                </thead>
                <tbody>
                  {result.allocations.map((item) => (
                    <tr key={item.district_name} className="border-t">
                      <td className="px-4 py-2.5">{item.rank}</td>
                      <td className="px-4 py-2.5">{item.district_name}</td>
                      <td className="px-4 py-2.5">
                        {item.existing_cctv.toLocaleString("ko-KR")}대
                      </td>
                      <td className="px-4 py-2.5 font-bold">
                        +{item.new_cctv.toLocaleString("ko-KR")}대
                      </td>
                      <td className="px-4 py-2.5">
                        {item.current_arrest_rate.toFixed(2)}% →{" "}
                        {item.expected_arrest_rate.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </form>

      {error && (
        <p className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <div role="tablist" className="flex border-b">
        {VIEW_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={tab.key === activeView}
            onClick={() => setActiveView(tab.key)}
            className={cn(
              "-mb-px border-b-2 px-4 py-2.5 text-sm transition-colors",
              tab.key === activeView
                ? "border-foreground font-semibold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeView === "map" && (
        <CrimeCctvDistrictMap allocations={result?.allocations ?? null} />
      )}
      {activeView === "correlation" && <CrimeCctvChartGroup group="scatter" />}
      {activeView === "heatmap" && <CrimeCctvChartGroup group="heatmap" />}

      <div className="flex flex-col gap-4 rounded-xl border-2 border-emerald-700/60 bg-background p-4">
        <h3 className="text-lg font-bold">
          {applied.year} 서울시 CCTV 배분 시뮬레이션
        </h3>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { label: "분석 대상", value: `${DISTRICT_COUNT}개 구` },
            {
              label: "신규 설치 목표",
              value: `${applied.target_count.toLocaleString("ko-KR")}대`,
            },
            { label: "배분 전략", value: `${STRATEGY_OPTIONS.length}종` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg bg-black p-3">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-lg font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[
            {
              icon: ChartNoAxesColumnIncreasing,
              title: "자치구별 배분 결과",
              description: "기존 설치 대수와 신규 설치 대수 비교",
            },
            {
              icon: Route,
              title: "정책별 비교",
              description: `${STRATEGY_OPTIONS.length}가지 배분 전략 및 형평성 분석`,
            },
          ].map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col gap-1 rounded-lg border p-3">
              <Icon className="mb-1 size-4 text-sky-400" />
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          최종 화면 구성 예시이며 실제 배분 결과가 아닙니다.
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        {applied.year}년 배분안의 화면 예시입니다.
      </p>
    </section>
  );
}
