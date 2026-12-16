"use client";

import { useEffect } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Ship } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DATA_SUMMARY,
  useTitanicStore,
  type Gender,
  type Pclass,
} from "@/store/titanic-store";
import { TitanicFeatureTable } from "@/components/titanic-feature-table";

const PIPELINE_STEPS = [
  "1. 데이터 탐색",
  "2. 전처리",
  "3. 모델 학습",
  "4. 생존 예측",
] as const;

const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: "female", label: "여성" },
  { value: "male", label: "남성" },
];

const PCLASS_OPTIONS: { value: Pclass; label: string }[] = [
  { value: 1, label: "1등석" },
  { value: 2, label: "2등석" },
  { value: 3, label: "3등석" },
];

function isGender(value: unknown): value is Gender {
  return value === "female" || value === "male";
}

function isPclass(value: unknown): value is Pclass {
  return value === 1 || value === 2 || value === 3;
}

const OVERVIEW_STEP = 0;
const MODEL_STEP = 2;
const PREDICTION_STEP = 3;

const SUMMARY_CARD_ROUTES: Partial<
  Record<(typeof DATA_SUMMARY)[number]["key"], string>
> = {
  count: "/titanic/train-data",
  test_count: "/titanic/test-data",
  survivor_count: "/titanic/survivors",
};

export function TitanicDashboard() {
  const activeStep = useTitanicStore((state) => state.activeStep);
  const summary = useTitanicStore((state) => state.summary);
  const statsLoading = useTitanicStore((state) => state.statsLoading);
  const statsError = useTitanicStore((state) => state.statsError);
  const gender = useTitanicStore((state) => state.gender);
  const age = useTitanicStore((state) => state.age);
  const pclass = useTitanicStore((state) => state.pclass);
  const prediction = useTitanicStore((state) => state.prediction);
  const predicting = useTitanicStore((state) => state.predicting);
  const predictError = useTitanicStore((state) => state.predictError);
  const setActiveStep = useTitanicStore((state) => state.setActiveStep);
  const setGender = useTitanicStore((state) => state.setGender);
  const setAge = useTitanicStore((state) => state.setAge);
  const setPclass = useTitanicStore((state) => state.setPclass);
  const predict = useTitanicStore((state) => state.predict);
  const fetchStats = useTitanicStore((state) => state.fetchStats);
  const modelScores = useTitanicStore((state) => state.modelScores);
  const modelScoresLoading = useTitanicStore(
    (state) => state.modelScoresLoading
  );
  const modelScoresError = useTitanicStore((state) => state.modelScoresError);
  const fetchModelScores = useTitanicStore((state) => state.fetchModelScores);

  useEffect(() => {
    const controller = new AbortController();
    void fetchStats(controller.signal);
    return () => controller.abort();
  }, [fetchStats]);

  useEffect(() => {
    if (
      (activeStep !== OVERVIEW_STEP && activeStep !== MODEL_STEP) ||
      useTitanicStore.getState().modelScores.length > 0
    ) {
      return;
    }
    const controller = new AbortController();
    void fetchModelScores(controller.signal);
    return () => controller.abort();
  }, [activeStep, fetchModelScores]);

  function handlePredict(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void predict();
  }

  const performanceCard = (
    <Card
      aria-label="알고리즘 성능 비교"
      className="border border-border bg-background/60 p-5 ring-0"
    >
      <CardHeader className="px-0 pb-1">
        <CardTitle className="text-base font-bold">
          알고리즘 성능 비교
        </CardTitle>
        <CardDescription className="text-xs">
          정확도 · StratifiedKFold 5-fold 교차검증 평균
        </CardDescription>
      </CardHeader>

      <CardContent className="px-0 pt-2">
        {modelScoresError ? (
          <p role="alert" className="text-xs text-destructive">
            {modelScoresError}
          </p>
        ) : modelScoresLoading || modelScores.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            모델을 학습하고 평가하는 중...
          </p>
        ) : (
          <div className="rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead scope="col" className="w-16 px-3">
                    순위
                  </TableHead>
                  <TableHead scope="col" className="px-3">
                    모델
                  </TableHead>
                  <TableHead scope="col" className="w-full min-w-24 px-3">
                    진행률
                  </TableHead>
                  <TableHead scope="col" className="px-3 text-right">
                    정확도
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {modelScores.map(({ rank, model_name, accuracy }) => (
                  <TableRow key={model_name}>
                    <TableCell className="px-3">{rank}</TableCell>
                    <TableCell className="px-3 font-medium">
                      {model_name}
                    </TableCell>
                    <TableCell className="px-3">
                      <Progress
                        value={accuracy * 100}
                        aria-label={`${model_name} 정확도`}
                        className="gap-0 [&_[data-slot=progress-indicator]]:bg-slate-500 dark:[&_[data-slot=progress-indicator]]:bg-slate-400 [&_[data-slot=progress-track]]:h-2"
                      />
                    </TableCell>
                    <TableCell className="px-3 text-right font-mono tabular-nums">
                      {accuracy.toFixed(4)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const predictionCard = (
    <Card
      aria-label="나의 생존 가능성 예측"
      className="border border-border bg-background/60 p-5 ring-0"
    >
      <CardHeader className="px-0 pb-1">
        <CardTitle className="text-base font-bold">
          나의 생존 가능성 예측
        </CardTitle>
        <CardDescription className="text-xs">
          내가 타이타닉에 탑승했다면?
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 px-0 pt-2">
        <form onSubmit={handlePredict} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <Label
                htmlFor="titanic-gender"
                className="text-xs text-muted-foreground"
              >
                성별
              </Label>
              <Select
                items={GENDER_OPTIONS}
                value={gender}
                onValueChange={(value) => {
                  if (isGender(value)) setGender(value);
                }}
              >
                <SelectTrigger
                  id="titanic-gender"
                  className="h-9 w-full bg-background"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GENDER_OPTIONS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1">
              <Label
                htmlFor="titanic-age"
                className="text-xs text-muted-foreground"
              >
                나이
              </Label>
              <Input
                id="titanic-age"
                type="number"
                min={0}
                max={120}
                value={age}
                onChange={(event) => setAge(event.target.value)}
                required
                className="h-9 bg-background"
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label
                htmlFor="titanic-cabin"
                className="text-xs text-muted-foreground"
              >
                객실 등급
              </Label>
              <Select
                items={PCLASS_OPTIONS}
                value={pclass}
                onValueChange={(value) => {
                  if (isPclass(value)) setPclass(value);
                }}
              >
                <SelectTrigger
                  id="titanic-cabin"
                  className="h-9 w-full bg-background"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PCLASS_OPTIONS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={predicting}
            className="mt-1 h-10 w-full bg-slate-700 text-white hover:bg-slate-600 dark:bg-[#2a4365] dark:hover:bg-[#33527a]"
          >
            {predicting ? "예측하는 중..." : "생존 예측하기"}
          </Button>
        </form>

        <div className="rounded-xl border border-border p-3 text-center">
          <p className="text-xs text-muted-foreground">
            {prediction ? `예측 결과 · ${prediction.model_name}` : "예측 결과"}
          </p>
          {predictError ? (
            <p role="alert" className="mt-1 text-sm text-destructive">
              {predictError}
            </p>
          ) : prediction ? (
            <p
              className={`mt-1 text-2xl font-bold ${
                prediction.survived
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {prediction.survived ? "생존" : "사망"}
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              조건을 입력하고 생존 예측하기를 눌러 주세요.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Card
      aria-label="타이타닉 생존자 예측 대시보드"
      className="w-full rounded-2xl border border-border p-6 shadow-sm ring-0"
    >
      <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-0 pb-4">
        <div className="flex items-center gap-3">
          <Ship className="size-7 shrink-0 text-foreground" aria-hidden="true" />
          <div>
            <CardTitle className="text-xl font-bold tracking-tight">
              타이타닉 생존자 예측
            </CardTitle>
            <CardDescription className="text-xs">
              Titanic · Machine Learning Project
            </CardDescription>
          </div>
        </div>
        <Badge
          variant="outline"
          className="bg-muted px-3 py-1 text-xs text-muted-foreground"
        >
          실습 프로젝트 01
        </Badge>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-0">
        <nav
          aria-label="머신러닝 단계"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {PIPELINE_STEPS.map((step, index) => {
            const active = activeStep === index;
            return (
              <Button
                key={step}
                type="button"
                variant={active ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveStep(index)}
                className="justify-start text-xs sm:justify-center"
              >
                {step}
              </Button>
            );
          })}
        </nav>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DATA_SUMMARY.map(({ label, key, unit }) => {
            const valueText = statsLoading
              ? "..."
              : summary
                ? `${summary[key]}${unit}`
                : 0;
            const href = SUMMARY_CARD_ROUTES[key];

            if (href) {
              return (
                <Link
                  key={key}
                  href={href}
                  aria-label={`${label} 상세 페이지로 이동`}
                  className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card
                    size="sm"
                    className="h-full justify-between border border-border bg-background/60 p-3.5 ring-0 transition-colors hover:border-foreground/40 hover:bg-muted/40"
                  >
                    <span className="text-xs text-muted-foreground">
                      {label}
                    </span>
                    <strong className="mt-2 text-2xl font-bold tracking-tight">
                      {valueText}
                    </strong>
                  </Card>
                </Link>
              );
            }

            return (
              <Card
                key={key}
                size="sm"
                className="justify-between border border-border bg-background/60 p-3.5 ring-0"
              >
                <span className="text-xs text-muted-foreground">{label}</span>
                <strong className="mt-2 text-2xl font-bold tracking-tight">
                  {valueText}
                </strong>
              </Card>
            );
          })}
        </div>

        {statsError && (
          <p role="alert" className="text-xs text-destructive">
            {statsError}
          </p>
        )}

        {activeStep === 1 && (
          <>
            <TitanicFeatureTable
              group="base"
              title="피처 엔지니어링"
              description="학습 데이터 기준 · 아웃라이어는 IQR 1.5배 기준 (비율 척도만)"
            />
            <TitanicFeatureTable
              group="derived"
              title="파생 피처"
              description="이름 · 나이 · 운임에서 만든 피처 · 운임 밴드는 학습 데이터 운임 3분위 기준"
            />
          </>
        )}

        {activeStep === OVERVIEW_STEP && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {performanceCard}
            {predictionCard}
          </div>
        )}

        {activeStep === MODEL_STEP && performanceCard}

        {activeStep === PREDICTION_STEP && predictionCard}
      </CardContent>
    </Card>
  );
}
