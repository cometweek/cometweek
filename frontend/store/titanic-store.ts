import { create } from "zustand";
import { buildApiUrl } from "@/lib/api";

export type SummaryStat = {
  label: string;
  value: string | number;
};

export type Gender = "여성" | "남성";
export type CabinClass = "1등석" | "2등석" | "3등석";

type TitanicPayload = {
  summary_stats?: SummaryStat[];
  "데이터 길이"?: number;
  "테스트 데이터"?: number;
  "학습 데이터 생존자"?: number;
  "학습 데이터 생존율"?: number;
};

const DEFAULT_SUMMARY_STATS: SummaryStat[] = [
  { label: "학습 데이터", value: 0 },
  { label: "테스트 데이터", value: 0 },
  { label: "학습 데이터 생존자", value: 0 },
  { label: "학습 데이터 생존율", value: 0 },
];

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

type TitanicState = {
  activeStep: number;
  summaryStats: SummaryStat[];
  statsLoading: boolean;
  statsError: string | null;
  gender: Gender;
  age: string;
  cabinClass: CabinClass;
  prediction: "생존" | "사망";
  setActiveStep: (step: number) => void;
  setGender: (gender: Gender) => void;
  setAge: (age: string) => void;
  setCabinClass: (cabinClass: CabinClass) => void;
  predict: () => void;
  fetchStats: (signal?: AbortSignal) => Promise<void>;
};

export const useTitanicStore = create<TitanicState>((set, get) => ({
  activeStep: 0,
  summaryStats: DEFAULT_SUMMARY_STATS,
  statsLoading: true,
  statsError: null,
  gender: "여성",
  age: "25",
  cabinClass: "1등석",
  prediction: "생존",

  setActiveStep: (activeStep) => set({ activeStep }),
  setGender: (gender) => set({ gender }),
  setAge: (age) => set({ age }),
  setCabinClass: (cabinClass) => set({ cabinClass }),

  predict: () => {
    const { gender, age, cabinClass } = get();
    const parsedAge = Number(age) || 0;
    set({ prediction: predictDummySurvival(gender, parsedAge, cabinClass) });
  },

  fetchStats: async (signal) => {
    set({ statsLoading: true, statsError: null });
    try {
      const response = await fetch(buildApiUrl("/titanic"), { signal });
      if (!response.ok) {
        throw new Error("타이타닉 데이터 요청 실패");
      }
      const data: TitanicPayload = await response.json();
      if (Array.isArray(data.summary_stats) && data.summary_stats.length > 0) {
        set({ summaryStats: data.summary_stats });
      } else if (typeof data["데이터 길이"] === "number") {
        set({
          summaryStats: [
            { label: "학습 데이터", value: `${data["데이터 길이"]}명` },
            {
              label: "테스트 데이터",
              value:
                typeof data["테스트 데이터"] === "number"
                  ? `${data["테스트 데이터"]}명`
                  : 0,
            },
            {
              label: "학습 데이터 생존자",
              value:
                typeof data["학습 데이터 생존자"] === "number"
                  ? `${data["학습 데이터 생존자"]}명`
                  : 0,
            },
            {
              label: "학습 데이터 생존율",
              value:
                typeof data["학습 데이터 생존율"] === "number"
                  ? `${data["학습 데이터 생존율"]}%`
                  : 0,
            },
          ],
        });
      } else {
        throw new Error("잘못된 응답 형식");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      set({
        statsError: "백엔드에서 타이타닉 요약 데이터를 불러오지 못했습니다.",
      });
    } finally {
      if (!signal?.aborted) {
        set({ statsLoading: false });
      }
    }
  },
}));
