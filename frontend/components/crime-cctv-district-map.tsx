"use client";

import { useEffect, useState } from "react";
import { buildApiUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

type MapMetric = { key: string; label: string };
type DistrictMetricValue = { key: string; value_text: string; ratio: number };
type DistrictFeature = {
  district_name: string;
  coordinates: [number, number][][];
  police_location: [number, number];
  fill_colors: Record<string, string>;
  metric_values: DistrictMetricValue[];
};
type DistrictMapResponse = {
  source_note: string;
  legend_colors: string[];
  metrics: MapMetric[];
  districts: DistrictFeature[];
};

/** 전송 결과에서 지도에 쓰는 구별 신규 배분 (backend DistrictAllocation 일부) */
export type MapAllocation = {
  district_name: string;
  new_cctv: number;
  fill_color: string;
  ratio: number;
};

const ALLOCATION_KEY = "new_cctv";
const ALLOCATION_METRIC: MapMetric = { key: ALLOCATION_KEY, label: "신규 배분" };

const VIEW_WIDTH = 520;
const VIEW_PADDING = 12;

/** [경도, 위도]를 SVG 좌표로 바꾸는 화면용 투영 함수를 만든다. */
function createProjection(districts: DistrictFeature[]) {
  const points = districts.flatMap((district) => district.coordinates.flat());
  const longitudes = points.map(([lng]) => lng);
  const latitudes = points.map(([, lat]) => lat);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const lngScale = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const scale = (VIEW_WIDTH - VIEW_PADDING * 2) / ((maxLng - minLng) * lngScale);
  const viewHeight = (maxLat - minLat) * scale + VIEW_PADDING * 2;

  const project = ([lng, lat]: [number, number]): [number, number] => [
    VIEW_PADDING + (lng - minLng) * lngScale * scale,
    VIEW_PADDING + (maxLat - lat) * scale,
  ];
  return { project, viewHeight };
}

export function CrimeCctvDistrictMap({
  allocations = null,
}: {
  allocations?: MapAllocation[] | null;
}) {
  const [mapData, setMapData] = useState<DistrictMapResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeMetricKey, setActiveMetricKey] = useState("");
  const [selectedDistrictName, setSelectedDistrictName] = useState("");
  const [shownAllocations, setShownAllocations] = useState(allocations);

  // 새 전송 결과가 오면 지도와 막대를 신규 배분 기준으로 바꾸고, 초기화되면 첫 지표로 돌아간다.
  if (allocations !== shownAllocations) {
    setShownAllocations(allocations);
    setActiveMetricKey(allocations ? ALLOCATION_KEY : (mapData?.metrics[0]?.key ?? ""));
  }

  useEffect(() => {
    let ignore = false;
    fetch(buildApiUrl("/seoul/district-map"))
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`지도 데이터를 불러오지 못했습니다. (${response.status})`);
        }
        return (await response.json()) as DistrictMapResponse;
      })
      .then((data) => {
        if (ignore) return;
        setMapData(data);
        setActiveMetricKey(data.metrics[0]?.key ?? "");
        setSelectedDistrictName(data.districts[0]?.district_name ?? "");
      })
      .catch((error: unknown) => {
        if (ignore) return;
        setErrorMessage(
          error instanceof Error ? error.message : "지도 데이터를 불러오지 못했습니다.",
        );
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (errorMessage) {
    return (
      <div className="flex h-96 items-center justify-center rounded-xl border text-sm text-destructive">
        {errorMessage}
      </div>
    );
  }

  if (!mapData) {
    return (
      <div className="flex h-96 items-center justify-center rounded-xl border text-sm text-muted-foreground">
        지도를 불러오는 중입니다...
      </div>
    );
  }

  const { project, viewHeight } = createProjection(mapData.districts);
  const toPath = (rings: [number, number][][]) =>
    rings
      .map(
        (ring) =>
          ring
            .map((point, index) => {
              const [x, y] = project(point);
              return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join("") + "Z",
      )
      .join("");

  const allocationByName = new Map(
    (allocations ?? []).map((item) => [item.district_name, item]),
  );
  const metrics = allocations ? [ALLOCATION_METRIC, ...mapData.metrics] : mapData.metrics;
  const showsAllocation = allocations !== null && activeMetricKey === ALLOCATION_KEY;
  const fillColor = (district: DistrictFeature) =>
    showsAllocation
      ? allocationByName.get(district.district_name)?.fill_color
      : district.fill_colors[activeMetricKey];
  const metricValue = (district: DistrictFeature, key: string) => {
    if (key !== ALLOCATION_KEY) {
      return district.metric_values.find((item) => item.key === key);
    }
    const allocation = allocationByName.get(district.district_name);
    return allocation && {
      value_text: `${allocation.new_cctv.toLocaleString("ko-KR")}대`,
      ratio: allocation.ratio,
    };
  };

  const selectedDistrict = mapData.districts.find(
    (district) => district.district_name === selectedDistrictName,
  );
  // 선택한 구의 굵은 테두리가 이웃 구에 가리지 않도록 맨 마지막에 그린다.
  const orderedDistricts = [
    ...mapData.districts.filter((district) => district !== selectedDistrict),
    ...(selectedDistrict ? [selectedDistrict] : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="rounded-xl border p-3">
          <svg
            viewBox={`0 0 ${VIEW_WIDTH} ${viewHeight.toFixed(0)}`}
            className="h-auto w-full"
            role="img"
            aria-label="서울시 자치구별 지표 지도"
          >
            {orderedDistricts.map((district) => {
              const isSelected = district === selectedDistrict;
              return (
                <path
                  key={district.district_name}
                  d={toPath(district.coordinates)}
                  fill={fillColor(district)}
                  stroke={isSelected ? "#333333" : "white"}
                  strokeWidth={isSelected ? 3 : 1}
                  strokeLinejoin="round"
                  className="cursor-pointer"
                  onMouseEnter={() => setSelectedDistrictName(district.district_name)}
                  onClick={() => setSelectedDistrictName(district.district_name)}
                >
                  <title>{district.district_name}</title>
                </path>
              );
            })}
            {mapData.districts.map((district) => {
              const [x, y] = project(district.police_location);
              return (
                <circle
                  key={`police-${district.district_name}`}
                  cx={x}
                  cy={y}
                  r={4}
                  fill="#111111"
                  stroke="white"
                  strokeWidth={1.5}
                  pointerEvents="none"
                />
              );
            })}
          </svg>
        </div>

        {selectedDistrict && (
          <div className="flex flex-col gap-5 rounded-xl border p-4">
            <p className="font-bold">{selectedDistrict.district_name}</p>
            {metrics.map((metric) => {
              const value = metricValue(selectedDistrict, metric.key);
              const isActive = metric.key === activeMetricKey;
              return (
                <div key={metric.key} className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveMetricKey(metric.key)}
                    aria-pressed={isActive}
                    className="flex items-center justify-between gap-2 text-left text-sm"
                  >
                    <span className={cn(isActive && "font-bold")}>{metric.label}</span>
                    <span className={cn(isActive && "font-bold")}>
                      {value?.value_text}
                    </span>
                  </button>
                  <div
                    role="presentation"
                    className={cn(
                      "h-2 rounded-full",
                      isActive ? "bg-red-600" : "bg-emerald-300",
                    )}
                    style={{ width: `${Math.round((value?.ratio ?? 0) * 100)}%` }}
                  />
                </div>
              );
            })}
            <p className="text-xs leading-5 text-muted-foreground">
              막대 길이는 25개 구 중 최댓값 대비 비율입니다.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          낮음
          {mapData.legend_colors.map((color) => (
            <span
              key={color}
              className="inline-block h-3 w-5 rounded-sm"
              style={{ backgroundColor: color }}
            />
          ))}
          높음
          <span className="ml-2">
            ({mapData.legend_colors.length}
            {showsAllocation ? "단계 · 신규 배분" : "분위"})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-full border-2 border-white bg-black" />
          경찰서 위치
        </div>
      </div>

      <p className="text-sm text-muted-foreground">{mapData.source_note}</p>
    </div>
  );
}
