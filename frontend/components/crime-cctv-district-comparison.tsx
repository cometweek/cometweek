"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { buildApiUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

/** GET /seoul/district-comparison 응답 (backend DistrictComparisonResponse) */
type ChartTab = {
  key: string;
  label: string;
  description: string;
  image_path: string;
  width: number;
  height: number;
};
type ArrestOutlier = {
  district: string;
  crime_type: string;
  occurrence_count: number;
  arrest_count: number;
  arrest_rate: number;
};
type DistrictComparisonResponse = {
  base_year: number;
  scatter_tabs: ChartTab[];
  heatmap_tabs: ChartTab[];
  arrest_outlier: ArrestOutlier;
};

const CRIME_STATISTICS_URL =
  "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/481.do";

function ChartTabs({
  tabs,
  activeKey,
  onSelect,
}: {
  tabs: ChartTab[];
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onSelect(tab.key)}
          aria-pressed={tab.key === activeKey}
          className={cn(
            "rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors",
            tab.key === activeKey
              ? "border-emerald-300 bg-emerald-300 text-neutral-900"
              : "hover:bg-muted",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function ChartPanel({ tab }: { tab: ChartTab }) {
  const imageUrl = buildApiUrl(tab.image_path);
  return (
    <div className="flex flex-col gap-4 rounded-2xl border p-5">
      <p className="text-sm leading-7">{tab.description}</p>
      <a
        href={imageUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${tab.label} 그래프를 새 탭에서 크게 보기`}
        className="mx-auto block w-full max-w-2xl rounded-2xl bg-white p-4 transition-opacity hover:opacity-90"
      >
        <Image
          src={imageUrl}
          alt={`${tab.label} 그래프`}
          width={tab.width}
          height={tab.height}
          className="h-auto w-full"
        />
      </a>
      <p className="text-center text-xs text-muted-foreground">
        그래프를 선택하면 새 탭에서 확대할 수 있습니다.
      </p>
    </div>
  );
}

/** 05 그래프 목록을 백엔드에서 한 번 불러온다. */
function useDistrictComparison() {
  const [data, setData] = useState<DistrictComparisonResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    fetch(buildApiUrl("/seoul/district-comparison"))
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`그래프 자료를 불러오지 못했습니다. (${response.status})`);
        }
        return (await response.json()) as DistrictComparisonResponse;
      })
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((error: unknown) => {
        if (ignore) return;
        setErrorMessage(
          error instanceof Error ? error.message : "그래프 자료를 불러오지 못했습니다.",
        );
      });
    return () => {
      ignore = true;
    };
  }, []);

  return { data, errorMessage };
}

function LoadState({ errorMessage }: { errorMessage: string }) {
  return errorMessage ? (
    <p className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive">
      {errorMessage}
    </p>
  ) : (
    <p className="text-sm text-muted-foreground">
      그래프를 만드는 중입니다... 처음 열 때는 몇 초 걸릴 수 있습니다.
    </p>
  );
}

/** 09 지도 화면의 탭에서 05의 산점도(scatter) 또는 히트맵(heatmap) 그래프를 보여준다. */
export function CrimeCctvChartGroup({ group }: { group: "scatter" | "heatmap" }) {
  const { data, errorMessage } = useDistrictComparison();
  const [selectedKey, setSelectedKey] = useState("");

  if (!data) return <LoadState errorMessage={errorMessage} />;

  const tabs = group === "scatter" ? data.scatter_tabs : data.heatmap_tabs;
  const activeTab = tabs.find((tab) => tab.key === selectedKey) ?? tabs[0];
  if (!activeTab) return null;

  return (
    <div className="flex flex-col gap-4">
      <ChartTabs tabs={tabs} activeKey={activeTab.key} onSelect={setSelectedKey} />
      <ChartPanel tab={activeTab} />
    </div>
  );
}

export function CrimeCctvDistrictComparison() {
  const { data, errorMessage } = useDistrictComparison();
  const [scatterKey, setScatterKey] = useState("");
  const [heatmapKey, setHeatmapKey] = useState("");

  // 선택 전에는 산점도(범죄 유형 간 관계)와 히트맵 모두 첫 탭을 연다.
  const scatterTab =
    data?.scatter_tabs.find((tab) => tab.key === scatterKey) ?? data?.scatter_tabs[0];
  const heatmapTab =
    data?.heatmap_tabs.find((tab) => tab.key === heatmapKey) ?? data?.heatmap_tabs[0];
  const outlier = data?.arrest_outlier;

  return (
    <section className="flex flex-col gap-8">
      <h2 className="text-xl font-bold">05 자치구별 지표 비교</h2>

      {!data && <LoadState errorMessage={errorMessage} />}

      {data && (
        <>
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold">1. 산점도로 상관관계 읽기</h3>
            <p className="text-sm leading-7 text-muted-foreground">
              04에서 정리한 {data.base_year}년 서울 25개 구를 비교합니다. 점 하나는
              자치구 한 곳, 선은 선형 회귀선, 음영은 회귀선의 95% 신뢰구간입니다.
            </p>
            <p className="text-sm leading-7 text-muted-foreground">
              피어슨 상관계수 r이 +1에 가까우면 두 값이 함께 커지고, −1에 가까우면
              한 값이 커질 때 다른 값은 작아지는 경향이 있습니다. 0에 가까울수록 선형
              관계가 약합니다.
            </p>
            <ChartTabs
              tabs={data.scatter_tabs}
              activeKey={scatterTab?.key ?? ""}
              onSelect={setScatterKey}
            />
            {scatterTab && <ChartPanel tab={scatterTab} />}
            <p className="text-sm leading-7 text-muted-foreground">
              <strong className="text-foreground">상관관계와 인과관계</strong> · 사건이
              많은 곳에 CCTV를 더 설치했을 수도 있습니다. 한 해의 상관계수만으로 설치
              효과를 판단할 수 없습니다. 설치 전후의 변화와 유동인구 등 다른 요인을
              함께 살펴보세요.
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t pt-8">
            <h3 className="text-lg font-semibold">2. 히트맵으로 25개 구 비교하기</h3>
            <p className="text-sm leading-7 text-muted-foreground">
              행은 자치구, 열은 범죄 유형입니다. 같은 열을 위아래로 읽고 두 화면에서
              구별 순서가 어떻게 달라지는지 확인하세요.
            </p>
            <ChartTabs
              tabs={data.heatmap_tabs}
              activeKey={heatmapTab?.key ?? ""}
              onSelect={setHeatmapKey}
            />
            {heatmapTab && <ChartPanel tab={heatmapTab} />}

            {outlier && (
              <p className="text-sm leading-7 text-muted-foreground">
                <strong className="text-foreground">
                  {outlier.district}의 {outlier.arrest_rate.toFixed(1)}%는 왜
                  나올까요?
                </strong>{" "}
                {outlier.crime_type} 검거 {outlier.arrest_count.toLocaleString("ko-KR")}
                건을 발생 {outlier.occurrence_count.toLocaleString("ko-KR")}건으로 나눈
                값입니다.{" "}
                <a
                  href={CRIME_STATISTICS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-4"
                >
                  서울시 통계
                </a>
                는 경찰관서 주소지 기준이며 서울지방경찰청의 검거 건수도 종로구에
                포함합니다. 이 비율을 개별 사건의 해결 확률로 해석하지 마세요.
              </p>
            )}

            <div className="flex flex-col gap-3 rounded-2xl border p-5">
              <p className="font-semibold">어떤 구에 먼저 배분할까요?</p>
              <p className="text-sm leading-7 text-muted-foreground">
                인구 대비 발생률 40%, CCTV 부족도 30%, 인구수 20%, 검거율 보완
                필요도 10%로 가중치를 정해 봅시다. 각 지표의 최솟값을 0, 최댓값을
                1로 맞추고, CCTV 밀도와 검거율은 낮을수록 점수가 높도록 1에서 뺍니다.
              </p>
              <p className="text-sm leading-7 text-muted-foreground">
                각 점수에 가중치를 곱해 더한 값이 구별 치안 수요 점수입니다. 가중치는
                실습용 가정입니다. 비중을 바꾸면 어느 구의 우선순위가 달라질까요?
              </p>
            </div>
          </div>

          <p className="border-t pt-6 text-sm text-muted-foreground">
            자료는 01의 서울시 공개 파일을 사용했습니다. Seaborn 범죄 분석 실습을
            참고해 {data.base_year}년 기준으로 다시 그렸습니다.
          </p>
        </>
      )}
    </section>
  );
}
