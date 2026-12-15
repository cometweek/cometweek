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
  DATA_SUMMARY,
  useTitanicStore,
  type CabinClass,
  type Gender,
} from "@/store/titanic-store";
import { TitanicFeatureTable } from "@/components/titanic-feature-table";

const PIPELINE_STEPS = [
  "1. 데이터 탐색",
  "2. 전처리",
  "3. 모델 학습",
  "4. 생존 예측",
] as const;

const MODEL_SCORES = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
] as const;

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
  const cabinClass = useTitanicStore((state) => state.cabinClass);
  const prediction = useTitanicStore((state) => state.prediction);
  const setActiveStep = useTitanicStore((state) => state.setActiveStep);
  const setGender = useTitanicStore((state) => state.setGender);
  const setAge = useTitanicStore((state) => state.setAge);
  const setCabinClass = useTitanicStore((state) => state.setCabinClass);
  const predict = useTitanicStore((state) => state.predict);
  const fetchStats = useTitanicStore((state) => state.fetchStats);

  useEffect(() => {
    const controller = new AbortController();
    void fetchStats(controller.signal);
    return () => controller.abort();
  }, [fetchStats]);

  function handlePredict(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    predict();
  }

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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card
            aria-label="알고리즘 성능 비교"
            className="border border-border bg-background/60 p-5 ring-0"
          >
            <CardHeader className="px-0 pb-1">
              <CardTitle className="text-base font-bold">
                알고리즘 성능 비교
              </CardTitle>
              <CardDescription className="text-xs">
                정확도 · 예시 데이터
              </CardDescription>
            </CardHeader>

            <CardContent className="px-0 pt-2">
              <ul className="flex flex-col gap-4">
                {MODEL_SCORES.map(({ name, accuracy }) => (
                  <li key={name} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span>{name}</span>
                      <span>{accuracy}%</span>
                    </div>
                    <Progress
                      value={accuracy}
                      aria-label={`${name} 정확도`}
                      className="gap-0 [&_[data-slot=progress-indicator]]:bg-slate-500 dark:[&_[data-slot=progress-indicator]]:bg-slate-400 [&_[data-slot=progress-track]]:h-2"
                    />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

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
                      value={gender}
                      onValueChange={(value) => {
                        if (value) setGender(value as Gender);
                      }}
                    >
                      <SelectTrigger
                        id="titanic-gender"
                        className="h-9 w-full bg-background"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="여성">여성</SelectItem>
                        <SelectItem value="남성">남성</SelectItem>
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
                      value={cabinClass}
                      onValueChange={(value) => {
                        if (value) setCabinClass(value as CabinClass);
                      }}
                    >
                      <SelectTrigger
                        id="titanic-cabin"
                        className="h-9 w-full bg-background"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1등석">1등석</SelectItem>
                        <SelectItem value="2등석">2등석</SelectItem>
                        <SelectItem value="3등석">3등석</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="mt-1 h-10 w-full bg-slate-700 text-white hover:bg-slate-600 dark:bg-[#2a4365] dark:hover:bg-[#33527a]"
                >
                  생존 예측하기
                </Button>
              </form>

              <div className="rounded-xl border border-border p-3 text-center">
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
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  );
}
