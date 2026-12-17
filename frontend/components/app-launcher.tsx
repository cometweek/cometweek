"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Grip, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAppStore } from "@/store/app-store";

function PersonFilledIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-6 shrink-0"
      aria-hidden="true"
    >
      <circle cx="12" cy="7.5" r="4" />
      <path d="M4.5 20a7.5 7 0 0 1 15 0Z" />
    </svg>
  );
}

function ChartTrendIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6 shrink-0"
      aria-hidden="true"
    >
      <path d="M3 3v15a3 3 0 0 0 3 3h15" />
      <path d="M7.5 18v-6M11.5 18v-8M15.5 18v-5.5M19.5 18v-8.5" />
      <path d="M7.5 9.5 11.5 5.5 15.5 8.5 20.5 3.5" />
    </svg>
  );
}

const LAUNCHER_PAGES = [
  {
    name: "피처 추출",
    href: "/feature-extraction",
    icon: <ChartTrendIcon />,
  },
  {
    name: "사주",
    href: "/saju",
    icon: (
      <Image
        src="/assets/saju-icon.png"
        alt=""
        width={28}
        height={28}
        className="size-7 object-contain dark:brightness-0 dark:invert"
      />
    ),
  },
] as const;

export function AppLauncher() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);
  const logout = useAppStore((state) => state.logout);
  const clearLoginError = useAppStore((state) => state.clearLoginError);

  const itemClassName =
    "flex w-full flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-xs font-medium text-foreground transition-colors hover:bg-muted";
  const iconClassName =
    "flex size-10 items-center justify-center rounded-full bg-muted text-foreground";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="페이지 런처"
            className="size-11 border-border bg-background text-foreground hover:bg-muted data-popup-open:bg-muted"
          />
        }
      >
        <Grip className="size-6" aria-hidden="true" />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        aria-label="페이지 목록"
        className="w-64 rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-lg"
      >
        <PopoverTitle className="px-1 text-xs font-semibold text-muted-foreground">
          페이지
        </PopoverTitle>
        <ul className="grid grid-cols-3 gap-1">
          <li>
            {loggedIn ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setOpen(false);
                  router.push("/");
                }}
                className={itemClassName}
              >
                <span className={iconClassName}>
                  <LogOut className="size-5" aria-hidden="true" />
                </span>
                <span>로그아웃</span>
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => {
                  clearLoginError();
                  setOpen(false);
                }}
                className={itemClassName}
              >
                <span className={iconClassName}>
                  <PersonFilledIcon />
                </span>
                <span>로그인</span>
              </Link>
            )}
          </li>
          {LAUNCHER_PAGES.map(({ name, href, icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className={itemClassName}
              >
                <span className={iconClassName}>{icon}</span>
                <span>{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
