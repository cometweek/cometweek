import { ArrowRight, ChartLine, HandHeart, HardHat } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type DataSource = {
  icon: LucideIcon;
  category: string;
  provider: string;
  title: string;
  description: string;
  tags: string[];
  url: string;
};

const dataSources: DataSource[] = [
  {
    icon: HardHat,
    category: "안전",
    provider: "서울 데이터 허브",
    title: "서울시 5대 범죄 발생현황 통계",
    description:
      "서울시 자치구별로 살인·강도·강간·절도·폭력의 발생 건수와 검거 건수를 연도별로 비교할 수 있습니다.",
    tags: ["5대 범죄", "발생·검거", "연도별"],
    url: "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/481.do",
  },
  {
    icon: ChartLine,
    category: "일반행정",
    provider: "서울 열린데이터광장",
    title: "서울시 자치구별 CCTV 설치현황",
    description:
      "서울시 각 자치구에 범죄 예방과 수사를 위해 설치한 방범용 CCTV 대수를 확인할 수 있습니다.",
    tags: ["방범용 CCTV", "자치구별", "설치 대수"],
    url: "https://data.seoul.go.kr/dataList/OA-21097/F/1/datasetView.do",
  },
  {
    icon: HandHeart,
    category: "인구/가구",
    provider: "서울 데이터 허브",
    title: "서울시 주민등록 세대 및 인구 통계",
    description:
      "자치구별 세대 수와 성별 인구를 연도별로 확인하고, 인구 대비 CCTV 설치 대수를 계산해 보세요.",
    tags: ["세대 수", "성별 인구", "자치구별"],
    url: "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/109.do",
  },
];

export function CrimeCctvDataCollection() {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">01 데이터 수집</h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {dataSources.map((source) => {
          const Icon = source.icon;
          return (
            <article
              key={source.url}
              className="flex flex-col overflow-hidden rounded-2xl border-2 border-transparent bg-white text-neutral-900 transition-colors hover:border-emerald-400"
            >
              <div className="flex h-48 items-center justify-center bg-neutral-100">
                <div className="flex size-28 items-center justify-center rounded-full border border-neutral-300 bg-white">
                  <Icon className="size-12 text-emerald-600" strokeWidth={1.5} />
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-5">
                <p className="text-center text-xs">
                  <span className="font-semibold">{source.category}</span>
                  <span className="mx-2 text-neutral-400">·</span>
                  <span className="text-neutral-500">{source.provider}</span>
                </p>
                <h3 className="text-center text-lg font-bold">
                  {source.title}
                </h3>
                <p className="text-sm leading-relaxed text-neutral-600">
                  {source.description}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {source.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-md bg-neutral-100 px-2 py-1 text-xs"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>

                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex w-fit items-center gap-2 pt-10 text-sm font-semibold underline underline-offset-4"
                >
                  데이터 원문 보기
                  <ArrowRight className="size-4" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
