"use client";

import { useState } from "react";
import { List, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const tocSections = [
  {
    title: "데이터 준비",
    items: [
      { number: "01", label: "데이터 수집" },
      { number: "02", label: "데이터 탐색" },
      { number: "03", label: "Geocoding API 실습 (선택)" },
    ],
  },
  {
    title: "데이터 분석 및 설계",
    items: [
      { number: "04", label: "데이터 진단 및 전처리" },
      { number: "05", label: "자치구별 지표 비교" },
      { number: "06", label: "프로젝트 아키텍처" },
    ],
  },
  {
    title: "최적화 및 시각화",
    items: [
      { number: "07", label: "추천 디자인 패턴" },
      { number: "08", label: "Strategy 패턴에 추가할 최적화 알고리즘" },
      { number: "09", label: "Folium 지도 시각화" },
    ],
  },
];

type CrimeCctvTocProps = {
  activeNumber: string;
  onSelect: (number: string) => void;
};

export function CrimeCctvToc({ activeNumber, onSelect }: CrimeCctvTocProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-end">
        <Button
          variant="outline"
          className="h-10 rounded-full px-4"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
        >
          {isOpen ? <X /> : <List />}
          {isOpen ? "목차 닫기" : "목차 열기"}
        </Button>
      </div>

      {isOpen && (
        <nav className="grid grid-cols-1 gap-6 rounded-2xl border bg-card p-4 md:grid-cols-3">
          {tocSections.map((section) => (
            <div key={section.title} className="flex flex-col gap-1">
              <h2 className="px-3 pb-2 text-sm font-semibold">
                {section.title}
              </h2>
              {section.items.map((item) => {
                const isActive = item.number === activeNumber;
                return (
                  <button
                    key={item.number}
                    type="button"
                    onClick={() => onSelect(item.number)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                      isActive
                        ? "bg-muted font-semibold text-foreground"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    )}
                  >
                    <span>{item.number}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      )}
    </div>
  );
}
