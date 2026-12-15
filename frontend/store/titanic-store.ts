import { create } from "zustand";
import { buildApiUrl } from "@/lib/api";

export const DATA_SUMMARY = [
  { label: "학습 데이터", key: "count", unit: "명" },
  { label: "테스트 데이터", key: "test_count", unit: "명" },
  { label: "학습 데이터 생존자", key: "survivor_count", unit: "명" },
  { label: "학습 데이터 생존율", key: "survival_rate", unit: "%" },
] as const;

export type TitanicSummary = Record<
  (typeof DATA_SUMMARY)[number]["key"],
  number
>;

export type Gender = "여성" | "남성";
export type CabinClass = "1등석" | "2등석" | "3등석";

function isTitanicSummary(value: unknown): value is TitanicSummary {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return DATA_SUMMARY.every(({ key }) => typeof record[key] === "number");
}

export type HandlingOption = {
  value: string;
  label: string;
};

export type FeatureProfile = {
  feature_name: string;
  label_ko: string;
  data_type: string;
  scale: string;
  missing_count: number;
  outlier_count: number | null;
  default_used: boolean;
  default_method: string;
  handling_options: HandlingOption[];
};

export type FeatureSelection = {
  is_used: boolean;
  method: string;
};

export type FeatureGroup = "base" | "derived";

type FeatureGroupState = {
  profiles: FeatureProfile[];
  loading: boolean;
  error: string | null;
};

const FEATURE_GROUP_PATHS: Record<FeatureGroup, string> = {
  base: "/titanic/features",
  derived: "/titanic/derived-features",
};

function isHandlingOption(value: unknown): value is HandlingOption {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.value === "string" && typeof record.label === "string";
}

function isFeatureProfile(value: unknown): value is FeatureProfile {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.feature_name === "string" &&
    typeof record.label_ko === "string" &&
    typeof record.data_type === "string" &&
    typeof record.scale === "string" &&
    typeof record.missing_count === "number" &&
    (typeof record.outlier_count === "number" ||
      record.outlier_count === null) &&
    typeof record.default_used === "boolean" &&
    typeof record.default_method === "string" &&
    Array.isArray(record.handling_options) &&
    record.handling_options.every(isHandlingOption)
  );
}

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
  summary: TitanicSummary | null;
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
  featureGroups: Record<FeatureGroup, FeatureGroupState>;
  featureSelections: Record<string, FeatureSelection>;
  fetchFeatures: (group: FeatureGroup, signal?: AbortSignal) => Promise<void>;
  setFeatureUsed: (featureName: string, isUsed: boolean) => void;
  setFeatureMethod: (featureName: string, method: string) => void;
};

export const useTitanicStore = create<TitanicState>((set, get) => ({
  activeStep: 0,
  summary: null,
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
      const data: unknown = await response.json();
      if (!isTitanicSummary(data)) {
        throw new Error("잘못된 응답 형식");
      }
      set({ summary: data });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      set({
        summary: null,
        statsError: "백엔드에서 타이타닉 요약 데이터를 불러오지 못했습니다.",
      });
    } finally {
      if (!signal?.aborted) {
        set({ statsLoading: false });
      }
    }
  },

  featureGroups: {
    base: { profiles: [], loading: false, error: null },
    derived: { profiles: [], loading: false, error: null },
  },
  featureSelections: {},

  fetchFeatures: async (group, signal) => {
    const setGroup = (patch: Partial<FeatureGroupState>) =>
      set({
        featureGroups: {
          ...get().featureGroups,
          [group]: { ...get().featureGroups[group], ...patch },
        },
      });

    setGroup({ loading: true, error: null });
    try {
      const response = await fetch(buildApiUrl(FEATURE_GROUP_PATHS[group]), {
        signal,
      });
      if (!response.ok) {
        throw new Error("타이타닉 피처 데이터 요청 실패");
      }
      const data: unknown = await response.json();
      if (!Array.isArray(data) || !data.every(isFeatureProfile)) {
        throw new Error("잘못된 응답 형식");
      }
      const defaultSelections: Record<string, FeatureSelection> = {};
      for (const profile of data) {
        defaultSelections[profile.feature_name] = {
          is_used: profile.default_used,
          method: profile.default_method,
        };
      }
      setGroup({ profiles: data });
      set({
        featureSelections: { ...defaultSelections, ...get().featureSelections },
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      setGroup({
        profiles: [],
        error: "백엔드에서 타이타닉 피처 데이터를 불러오지 못했습니다.",
      });
    } finally {
      if (!signal?.aborted) {
        setGroup({ loading: false });
      }
    }
  },

  setFeatureUsed: (featureName, isUsed) => {
    const current = get().featureSelections[featureName];
    if (!current) return;
    set({
      featureSelections: {
        ...get().featureSelections,
        [featureName]: { ...current, is_used: isUsed },
      },
    });
  },

  setFeatureMethod: (featureName, method) => {
    const current = get().featureSelections[featureName];
    if (!current) return;
    set({
      featureSelections: {
        ...get().featureSelections,
        [featureName]: { ...current, method },
      },
    });
  },
}));
