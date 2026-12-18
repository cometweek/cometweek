"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  Mail,
  Menu,
  Moon,
  RotateCw,
  Search,
  Sun,
} from "lucide-react";
import { AiToolsMenu } from "@/components/ai-tools-menu";
import { AppLauncher } from "@/components/app-launcher";
import { DevToolsMenu } from "@/components/dev-tools-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/app-store";

function YoutubeOutlineIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
      aria-hidden="true"
    >
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <polygon points="10,9 15.5,12 10,15" />
    </svg>
  );
}

function InstagramOutlineIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function XOutlineIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
      aria-hidden="true"
    >
      <path d="M4 4h4.2l11.6 16H15.6L4 4Z" />
      <path d="M19 4l-6 7M10.5 13.8 4.8 20" />
    </svg>
  );
}

const MENU_LINKS = [
  {
    label: "YouTube",
    href: "https://www.youtube.com/@cometweek",
    icon: YoutubeOutlineIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/cometweek/",
    icon: InstagramOutlineIcon,
  },
  {
    label: "Threads",
    href: "https://www.threads.net/@cometweek",
    icon: () => <AtSign className="size-5 shrink-0" aria-hidden="true" />,
  },
  {
    label: "X",
    href: "https://x.com/cometweek",
    icon: XOutlineIcon,
  },
] as const;

export function NavigationHeader() {
  const router = useRouter();

  const menuOpen = useAppStore((state) => state.menuOpen);
  const toggleMenu = useAppStore((state) => state.toggleMenu);
  const searchQuery = useAppStore((state) => state.searchQuery);
  const setSearchQuery = useAppStore((state) => state.setSearchQuery);
  const darkMode = useAppStore((state) => state.darkMode);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);
  const loggedIn = useAppStore((state) => state.loggedIn);

  function handleBack() {
    router.back();
  }

  function handleForward() {
    router.forward();
  }

  function handleRefresh() {
    window.location.reload();
  }

  return (
    <header className="sticky top-0 z-40 grid grid-cols-1 items-center gap-[18px] border-b border-border bg-background px-6 py-[18px] md:grid-cols-[minmax(max-content,1fr)_minmax(200px,420px)_minmax(max-content,1fr)]">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="메뉴"
          aria-expanded={menuOpen}
          onClick={toggleMenu}
          className={
            menuOpen
              ? "size-12 border border-foreground/70 bg-muted/70"
              : "size-12 border border-transparent"
          }
        >
          <Menu className="size-[30px]" aria-hidden="true" />
        </Button>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="lg"
            nativeButton={false}
            className="h-[54px] gap-3 px-[18px] text-2xl font-semibold whitespace-nowrap"
            render={<Link href={loggedIn ? "/admin" : "/"} />}
          >
            <span className="relative shrink-0 pt-5 pr-7">
              <Image
                src="/assets/tweek-icon.png"
                alt=""
                width={64}
                height={64}
                className="block size-16 object-contain drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]"
              />
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 rounded-lg bg-white px-2 py-1 text-[13px] leading-none font-extrabold tracking-wide text-sky-950 shadow-[0_0_10px_rgba(56,189,248,0.7)]"
              >
                {/* 꼬리를 먼저 그리고 글자를 위 레이어에 둬서 꼬리가 글자를 가리지 않게 한다. */}
                <span className="absolute -bottom-1 left-2 size-2.5 rotate-45 bg-white" />
                <span className="relative">come!</span>
              </span>
            </span>
            <Image
              src="/assets/tweek-wordmark.png"
              alt="Tweek"
              width={564}
              height={174}
              className="-ml-5 h-10 w-auto"
            />
          </Button>
          <div className="ml-2 flex items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="뒤로 가기"
              onClick={handleBack}
              className="rounded-full"
            >
              <ArrowLeft
                className="size-[18px]"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="앞으로 가기"
              onClick={handleForward}
              className="rounded-full"
            >
              <ArrowRight
                className="size-[18px]"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="새로고침"
              onClick={handleRefresh}
              className="rounded-full"
            >
              <RotateCw
                className="size-[18px]"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Button>
          </div>
        </div>
      </div>

      <div className="relative w-full">
        <Search
          className="pointer-events-none absolute top-1/2 left-[18px] size-6 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          placeholder="search"
          aria-label="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="h-[54px] rounded-full border-foreground/70 pl-[54px] text-[21px] md:text-[21px]"
        />
      </div>

      <div className="flex min-w-0 items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={darkMode ? "라이트 모드로 전환" : "다크 모드로 전환"}
          aria-pressed={darkMode}
          onClick={toggleDarkMode}
          className="size-11 border-border bg-background text-foreground hover:bg-muted"
        >
          {darkMode ? (
            <Sun className="size-6" aria-hidden="true" />
          ) : (
            <Moon className="size-6" aria-hidden="true" />
          )}
        </Button>
        <AppLauncher />
      </div>
      {menuOpen && (
        <div className="absolute top-full left-6 z-50 mt-3">
          <HamburgerMenu />
        </div>
      )}
    </header>
  );
}

export function HamburgerMenu() {
  const setMailModalOpen = useAppStore((state) => state.setMailModalOpen);

  return (
    <section
      aria-label="햄버거 메뉴"
      className="relative w-56 rounded-2xl border border-border bg-card p-3 shadow-lg"
    >
      <span
        aria-hidden="true"
        className="absolute -top-1.5 left-3.5 size-3 rotate-45 border-t border-l border-border bg-card"
      />
      <nav aria-label="소셜 및 메일 메뉴">
        <ul className="flex flex-col gap-1">
          {MENU_LINKS.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon />
                <span>{label}</span>
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setMailModalOpen(true)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
            >
              <Mail className="size-5 shrink-0" aria-hidden="true" />
              <span>메일</span>
            </button>
          </li>
          <li>
            <AiToolsMenu />
          </li>
          <li>
            <DevToolsMenu />
          </li>
        </ul>
      </nav>
    </section>
  );
}
