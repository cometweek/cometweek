"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Cctv, ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/app-store";

const HERO_IMAGE_PATH = "/images/tweek-hero.png";

const IMAGE_ICON_CLASS_NAME =
  "size-7 shrink-0 object-contain dark:brightness-0 dark:invert";

const PROJECT_CARDS = [
  {
    title: "타이타닉 생존 분석",
    href: "/titanic",
    icon: (
      <Image
        src="/assets/titanic-icon.png"
        alt=""
        width={28}
        height={28}
        className={IMAGE_ICON_CLASS_NAME}
      />
    ),
    tags: ["머신러닝", "생존 예측"],
    description:
      "승객의 등급, 성별, 나이 등 데이터를 바탕으로 생존 확률을 예측하고 핵심 변수를 분석합니다.",
  },
  {
    title: "사주 풀이",
    href: "/saju",
    icon: (
      <Image
        src="/assets/saju-icon.png"
        alt=""
        width={28}
        height={28}
        className={IMAGE_ICON_CLASS_NAME}
      />
    ),
    tags: ["라이프", "운세 분석"],
    description:
      "생년월일시를 바탕으로 사주팔자를 풀이하고 성향과 흐름을 쉽게 확인할 수 있습니다.",
  },
  {
    title: "범죄·CCTV 사각지대 분석",
    href: "/crime-cctv",
    icon: <Cctv className="size-7 shrink-0" aria-hidden="true" />,
    tags: ["공공데이터", "지리 시각화"],
    description:
      "지역별 범죄 발생률과 CCTV 설치 현황을 비교해 추가 설치가 시급한 취약 지역을 파악합니다.",
  },
] as const;

export function MainHome({ heroImageAvailable }: { heroImageAvailable: boolean }) {
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);
  const authHydrated = useAppStore((state) => state.authHydrated);
  const dateValue = useAppStore((state) => state.dateValue);
  const setDateValue = useAppStore((state) => state.setDateValue);

  useEffect(() => {
    if (authHydrated && loggedIn) {
      router.replace("/admin");
    }
  }, [authHydrated, loggedIn, router]);

  if (authHydrated && loggedIn) {
    return null;
  }

  return (
    <main className="flex min-w-0 flex-1 gap-6">
      <section className="flex flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-start justify-end gap-4">
          <div className="flex items-center gap-2">
            <Input
              type="text"
              value={dateValue}
              onChange={(event) => setDateValue(event.target.value)}
              placeholder="  /  /  "
              aria-label="날짜 입력"
              className="h-9 w-28 rounded-none border-foreground/70 text-center font-mono text-sm"
            />
            <Calendar
              className="size-6 shrink-0 text-foreground"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-12 pb-12">
          <div className="flex w-full flex-col items-center gap-6 text-center">
            {heroImageAvailable ? (
              <Image
                src={HERO_IMAGE_PATH}
                alt="트윅 AI 데이터 허브"
                width={1536}
                height={1235}
                priority
                className="h-auto w-full max-w-3xl rounded-2xl shadow-lg"
              />
            ) : (
              <div className="flex aspect-video w-full max-w-2xl flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 text-muted-foreground shadow-lg">
                <ImageIcon className="size-8" aria-hidden="true" />
                <p className="text-sm">
                  public/images/tweek-hero.png 이미지를 추가하면 여기에
                  표시됩니다.
                </p>
              </div>
            )}

            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Tweek AI 에이전트
            </h1>
            <p className="text-lg text-muted-foreground">
              Explore data, uncover patterns, and predict outcomes with Tweek.
            </p>
            <div className="flex flex-col gap-1 text-base text-foreground/80">
              <p>데이터 분석부터, 흥미로운 예측까지!</p>
              <p>
                다양한 경험을 Tweek과 함께
                이곳에서 만나보세요.
              </p>
            </div>
          </div>

          <ul className="grid w-full grid-cols-1 gap-6 md:grid-cols-3">
            {PROJECT_CARDS.map(({ title, href, icon, tags, description }) => (
              <li key={href}>
                <Link href={href} className="group block h-full rounded-xl">
                  <Card className="h-full transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:ring-2 group-hover:ring-foreground/40 group-focus-visible:ring-2 group-focus-visible:ring-foreground/40">
                    <CardHeader className="gap-3">
                      <CardTitle className="flex items-center gap-2.5 text-lg font-semibold">
                        {icon}
                        {title}
                      </CardTitle>
                      <div className="flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <CardDescription className="leading-relaxed">
                        {description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
