"use client";

import { useState } from "react";
import { Cctv } from "lucide-react";
import { CrimeCctvArchitecture } from "@/components/crime-cctv-architecture";
import { CrimeCctvDataCollection } from "@/components/crime-cctv-data-collection";
import { CrimeCctvDataExploration } from "@/components/crime-cctv-data-exploration";
import { CrimeCctvDesignPatterns } from "@/components/crime-cctv-design-patterns";
import { CrimeCctvDistrictComparison } from "@/components/crime-cctv-district-comparison";
import { CrimeCctvFoliumMap } from "@/components/crime-cctv-folium-map";
import { CrimeCctvOptimizationAlgorithms } from "@/components/crime-cctv-optimization-algorithms";
import { CrimeCctvGeocoding } from "@/components/crime-cctv-geocoding";
import { CrimeCctvPreprocessing } from "@/components/crime-cctv-preprocessing";
import { CrimeCctvToc } from "@/components/crime-cctv-toc";

export function CrimeCctvReport() {
  const [activeNumber, setActiveNumber] = useState("01");

  return (
    <div className="flex w-full flex-col gap-6">
      <CrimeCctvToc
        activeNumber={activeNumber}
        onSelect={setActiveNumber}
      />

      <div className="flex flex-col gap-6 rounded-2xl border bg-card p-5">
        <header className="flex items-center gap-4 border-b pb-5">
          <Cctv className="size-12 shrink-0 text-blue-500" strokeWidth={1.5} />
          <div className="flex min-w-0 flex-1 flex-col">
            <h1 className="text-2xl font-bold">
              내가 서울시장이라면 CCTV 1,000대를 어디에 배분할까?
            </h1>
            <p className="text-sm text-muted-foreground">
              Seoul CCTV · Data Analysis Project
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold">
            실습 프로젝트 02
          </span>
        </header>

        {activeNumber === "01" ? (
          <CrimeCctvDataCollection />
        ) : activeNumber === "02" ? (
          <CrimeCctvDataExploration />
        ) : activeNumber === "03" ? (
          <CrimeCctvGeocoding />
        ) : activeNumber === "04" ? (
          <CrimeCctvPreprocessing />
        ) : activeNumber === "05" ? (
          <CrimeCctvDistrictComparison />
        ) : activeNumber === "06" ? (
          <CrimeCctvArchitecture />
        ) : activeNumber === "07" ? (
          <CrimeCctvDesignPatterns />
        ) : activeNumber === "08" ? (
          <CrimeCctvOptimizationAlgorithms />
        ) : activeNumber === "09" ? (
          <CrimeCctvFoliumMap />
        ) : (
          <p className="text-sm text-muted-foreground">
            이 항목의 내용은 준비 중입니다.
          </p>
        )}
      </div>
    </div>
  );
}
