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

export type Gender = "female" | "male";
export type Pclass = 1 | 2 | 3;

export type PredictRequest = {
  gender: Gender;
  age: number;
  pclass: Pclass;
};

export type PredictResponse = {
  survived: boolean;
  model_name: string;
};

function isPredictResponse(value: unknown): value is PredictResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.survived === "boolean" &&
    typeof record.model_name === "string"
  );
}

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

export type ModelScore = {
  rank: number;
  model_name: string;
  accuracy: number;
};

function isModelScore(value: unknown): value is ModelScore {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.rank === "number" &&
    typeof record.model_name === "string" &&
    typeof record.accuracy === "number"
  );
}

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

type TitanicState = {
  activeStep: number;
  summary: TitanicSummary | null;
  statsLoading: boolean;
  statsError: string | null;
  gender: Gender;
  age: string;
  pclass: Pclass;
  prediction: PredictResponse | null;
  predicting: boolean;
  predictError: string | null;
  setActiveStep: (step: number) => void;
  setGender: (gender: Gender) => void;
  setAge: (age: string) => void;
  setPclass: (pclass: Pclass) => void;
  predict: () => Promise<void>;
  fetchStats: (signal?: AbortSignal) => Promise<void>;
  modelScores: ModelScore[];
  modelScoresLoading: boolean;
  modelScoresError: string | null;
  fetchModelScores: (signal?: AbortSignal) => Promise<void>;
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
  gender: "female",
  age: "25",
  pclass: 1,
  prediction: null,
  predicting: false,
  predictError: null,

  setActiveStep: (activeStep) => set({ activeStep }),
  setGender: (gender) => set({ gender }),
  setAge: (age) => set({ age }),
  setPclass: (pclass) => set({ pclass }),

  predict: async () => {
    const { gender, age, pclass } = get();
    const request: PredictRequest = { gender, age: Number(age), pclass };

    set({ predicting: true, predictError: null, prediction: null });
    try {
      const response = await fetch(buildApiUrl("/titanic/predict"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      if (!response.ok) {
        throw new Error("생존 예측 요청 실패");
      }
      const data: unknown = await response.json();
      if (!isPredictResponse(data)) {
        throw new Error("잘못된 응답 형식");
      }
      set({ prediction: data });
    } catch {
      set({
        prediction: null,
        predictError: "백엔드에서 생존 예측 결과를 받지 못했습니다. 입력값을 확인해 주세요.",
      });
    } finally {
      set({ predicting: false });
    }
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

  modelScores: [],
  modelScoresLoading: false,
  modelScoresError: null,

  fetchModelScores: async (signal) => {
    set({ modelScoresLoading: true, modelScoresError: null });
    try {
      const response = await fetch(buildApiUrl("/titanic/model-scores"), {
        signal,
      });
      if (!response.ok) {
        throw new Error("모델 점수 요청 실패");
      }
      const data: unknown = await response.json();
      if (!Array.isArray(data) || !data.every(isModelScore)) {
        throw new Error("잘못된 응답 형식");
      }
      set({ modelScores: data });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      set({
        modelScores: [],
        modelScoresError: "백엔드에서 모델 점수를 불러오지 못했습니다.",
      });
    } finally {
      if (!signal?.aborted) {
        set({ modelScoresLoading: false });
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
