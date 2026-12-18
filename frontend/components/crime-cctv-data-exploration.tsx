import { ArrowDown, Camera, ShieldCheck, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type SourceBox = { icon: LucideIcon; title: string; subtitle: string };

const SOURCE_BOXES: SourceBox[] = [
  { icon: ShieldCheck, title: "Crime", subtitle: "범죄 현황" },
  { icon: Camera, title: "CCTV", subtitle: "설치 현황" },
  { icon: Users, title: "Population", subtitle: "등록인구" },
];

const ANALYSIS_TOPICS = [
  "범죄 발생률",
  "범죄 검거율",
  "인구 대비 CCTV 비율",
  "CCTV와 범죄의 상관관계",
];

type ProfileCard = {
  icon: LucideIcon;
  title: string;
  rows: { label: string; value: string }[];
  description: string;
  total_label: string;
  total_value: string;
};

const PROFILE_CARDS: ProfileCard[] = [
  {
    icon: ShieldCheck,
    title: "Crime · 범죄 현황",
    rows: [
      { label: "기간", value: "2014~2021년" },
      { label: "크기", value: "1,000행 × 5열" },
      { label: "행 구분 기준", value: "기준년 · 시군구 · 범죄별" },
      { label: "주요 수치", value: "발생(건), 검거(건)" },
      { label: "결측값", value: "발생 1개 · 검거 2개" },
      { label: "중복 행", value: "0행" },
    ],
    description:
      "2021년 125행을 자치구별로 묶어 5개 범죄 유형의 발생 건수와 검거 건수를 각각 더합니다.",
    total_label: "2021년 서울시 합계",
    total_value: "발생 80,445건 · 검거 58,012건",
  },
  {
    icon: Camera,
    title: "CCTV · 설치 현황",
    rows: [
      { label: "기간", value: "2015~2025년" },
      { label: "크기", value: "25행 × 13열" },
      { label: "행 구분 기준", value: "구분(자치구)" },
      { label: "주요 수치", value: "연도별 누적 설치 대수" },
      { label: "결측값", value: "없음" },
      { label: "중복 행", value: "0행" },
    ],
    description:
      "서울시 합계인 '계' 행을 제외한 25개 구의 자료입니다. 매년 누적한 값이므로 2021년 열만 사용합니다.",
    total_label: "2021년 서울시 합계",
    total_value: "누적 74,408대",
  },
  {
    icon: Users,
    title: "Population · 등록인구",
    rows: [
      { label: "기간", value: "1991~2025년" },
      { label: "크기", value: "898행 × 7열" },
      { label: "행 구분 기준", value: "통계연도 · 구명" },
      { label: "주요 수치", value: "세대수, 인구수, 남녀 인구수" },
      { label: "결측값", value: "없음" },
      { label: "중복 행", value: "0행" },
    ],
    description:
      "2021년 26행에서 서울시 합계인 '계'를 빼고 25개 구의 인구수를 사용합니다. 남녀 인구수의 합과 대조해 보세요.",
    total_label: "2021년 서울시 합계",
    total_value: "등록인구 9,736,027명",
  },
];

function FlowArrow() {
  return (
    <div className="flex justify-center py-3 text-muted-foreground">
      <ArrowDown className="size-5" />
    </div>
  );
}

export function CrimeCctvDataExploration() {
  return (
    <section className="flex flex-col gap-10">
      <h2 className="text-2xl font-bold">02 데이터 탐색</h2>

      <div className="flex flex-col gap-5">
        <h3 className="text-lg font-semibold">최종 프로젝트 데이터 분석 구조</h3>

        <div className="flex flex-col rounded-2xl border bg-background p-7">
          <div className="grid grid-cols-3 gap-3">
            {SOURCE_BOXES.map(({ icon: Icon, title, subtitle }) => (
              <div
                key={title}
                className="flex flex-col items-center gap-2 rounded-xl bg-sky-100 px-3 py-9 text-neutral-900"
              >
                <Icon className="size-6 text-blue-600" />
                <p className="text-lg font-semibold">{title}</p>
                <p className="text-sm text-neutral-600">{subtitle}</p>
              </div>
            ))}
          </div>

          <div className="mx-[16.67%] h-6 rounded-b-md border-x border-b border-muted-foreground/60" />
          <FlowArrow />

          <div className="flex flex-col items-center gap-2 py-5 text-center">
            <p className="text-base font-semibold">Data Preprocessing</p>
            <p className="text-sm text-muted-foreground">
              컬럼 정리 · 자치구 이름 통일 · 결측치 처리
            </p>
          </div>
          <FlowArrow />

          <div className="flex flex-col items-center gap-2 rounded-xl bg-neutral-700/60 px-4 py-9 text-center">
            <p className="text-base font-semibold">Data Merge</p>
            <p className="text-sm text-muted-foreground">
              자치구를 공통 키로 병합
            </p>
            <code className="mt-3 max-w-full overflow-x-auto rounded-md bg-black px-4 py-2.5 font-mono text-sm whitespace-nowrap">
              pd.merge(crime, cctv, on=&quot;district&quot;).merge(population,
              on=&quot;district&quot;)
            </code>
          </div>
          <FlowArrow />

          <div className="flex flex-col items-center gap-2 rounded-xl bg-emerald-50 px-4 py-8 text-center text-neutral-900">
            <p className="text-lg font-semibold">서울시 범죄 데이터 분석</p>
            <p className="text-sm text-neutral-600">25개 자치구 통합 데이터</p>
          </div>

          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ANALYSIS_TOPICS.map((topic) => (
              <li
                key={topic}
                className="rounded-full border px-4 py-3 text-center text-sm font-semibold"
              >
                {topic}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-base leading-7 text-muted-foreground">
          같은 연도의 자료를 고른 뒤 자치구 이름을 맞추고 각 자료를 자치구당 한
          행으로 정리합니다. 자치구명(district)으로 병합한 뒤 25개 구가 한 번씩
          나오는지 확인하세요.
        </p>
        <p className="text-base leading-7 text-muted-foreground">
          <strong className="text-foreground">해석할 때 주의하세요.</strong>{" "}
          공식 범죄 통계는 경찰관서 주소지를 기준으로 자치구를 분류하므로 실제
          사건 발생지와 다를 수 있습니다. CCTV 설치 대수와 범죄 발생률 사이에
          상관관계가 있어도 인과관계를 단정할 수 없습니다.
        </p>
      </div>

      <div className="flex flex-col gap-5 border-t pt-8">
        <h3 className="text-lg font-semibold">데이터별 프로파일링</h3>
        <p className="text-base leading-7 text-muted-foreground">
          범죄 자료는 2021년까지 있어 세 파일의 공통 기간 중 가장 최근인
          2021년을 사용합니다. 지역 열에 자치구가 있으면 04로, 경찰서 이름만
          있다면 03으로 이동하세요.
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PROFILE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="flex flex-col gap-5 rounded-2xl border bg-background p-6"
              >
                <h4 className="flex items-center gap-2 text-base font-semibold">
                  <Icon className="size-5" />
                  {card.title}
                </h4>
                <dl className="flex flex-col text-sm">
                  {card.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between gap-3 border-b py-3.5"
                    >
                      <dt className="text-muted-foreground">{row.label}</dt>
                      <dd className="text-right font-semibold">{row.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-sm leading-6 text-muted-foreground">
                  {card.description}
                </p>
                <div className="mt-auto flex flex-col gap-1 rounded-xl bg-muted px-4 py-4">
                  <p className="text-xs text-muted-foreground">
                    {card.total_label}
                  </p>
                  <p className="text-lg font-bold">{card.total_value}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
