"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { MailModal } from "@/components/mail-modal";
import { HamburgerMenu, NavigationHeader } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const isMain = pathname === "/";
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const darkMode = useAppStore((state) => state.darkMode);
  const menuOpen = useAppStore((state) => state.menuOpen);
  const itemThreeSelected = useAppStore((state) => state.itemThreeSelected);
  const setItemThreeSelected = useAppStore(
    (state) => state.setItemThreeSelected
  );

  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const sidebar = (
    <aside
      aria-label="사이드바 메뉴"
      className={`w-40 border border-foreground/70 bg-card p-3 ${
        isMain ? "flex-1" : "absolute top-full left-0 z-30 mt-2 shadow-lg"
      }`}
    >
      <ul className="flex flex-col gap-2.5">
        <li>
          <Link
            href="/titanic"
            onClick={() => setItemThreeSelected(false)}
            className="flex w-full items-center justify-start gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-[15px] font-medium whitespace-nowrap text-foreground/85 transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <Image
              src="/assets/titanic-icon.png"
              alt=""
              width={28}
              height={28}
              className="size-7 shrink-0 object-contain dark:brightness-0 dark:invert"
            />
            <span>타이타닉</span>
          </Link>
        </li>
        <li>
          <Link
            href="/saju"
            onClick={() => setItemThreeSelected(false)}
            className="flex w-full items-center justify-start gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-[15px] font-medium whitespace-nowrap text-foreground/85 transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <Image
              src="/assets/saju-icon.png"
              alt=""
              width={28}
              height={28}
              className="size-7 shrink-0 object-contain dark:brightness-0 dark:invert"
            />
            <span>사주</span>
          </Link>
        </li>
        <li>
          <button
            type="button"
            onClick={() => setItemThreeSelected(true)}
            className={`flex w-full items-center justify-start rounded-lg px-2.5 py-2.5 text-left text-[15px] font-medium whitespace-nowrap transition-colors ${
              itemThreeSelected
                ? "bg-muted text-foreground"
                : "text-foreground/85 hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            Item Three
          </button>
        </li>
      </ul>
    </aside>
  );

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <NavigationHeader />

      <div className="flex flex-1 gap-6 p-6">
        <div className="flex shrink-0 flex-col items-start gap-4">
          {menuOpen && <HamburgerMenu />}
          {isMain ? (
            sidebar
          ) : (
            <div className="relative">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={
                  sidebarOpen ? "사이드바 메뉴 접기" : "사이드바 메뉴 펼치기"
                }
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen((open) => !open)}
                className="size-11"
              >
                <ChevronDown
                  className={`size-6 transition-transform duration-200 ${
                    sidebarOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </Button>
              {sidebarOpen && sidebar}
            </div>
          )}
        </div>

        {children}
      </div>

      <MailModal recipientEmail="cometweek@gmail.com" />
    </div>
  );
}
