"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Grip, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAppStore } from "@/store/app-store";

const LAUNCHER_PAGES = [
  { name: "피처 추출", href: "/feature-extraction", iconSrc: "/assets/titanic-icon.png" },
  { name: "사주", href: "/saju", iconSrc: "/assets/saju-icon.png" },
] as const;

export function AppLauncher() {
  const [open, setOpen] = useState(false);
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
            className="border-border bg-background text-foreground hover:bg-muted data-popup-open:bg-muted"
          />
        }
      >
        <Grip className="size-4" aria-hidden="true" />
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
                  <LogIn className="size-5" aria-hidden="true" />
                </span>
                <span>로그인</span>
              </Link>
            )}
          </li>
          {LAUNCHER_PAGES.map(({ name, href, iconSrc }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className={itemClassName}
              >
                <span className={iconClassName}>
                  <Image
                    src={iconSrc}
                    alt=""
                    width={28}
                    height={28}
                    className="size-7 object-contain dark:brightness-0 dark:invert"
                  />
                </span>
                <span>{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
