"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AtSign,
  Home,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { AiToolsMenu } from "@/components/ai-tools-menu";
import { DevToolsMenu } from "@/components/dev-tools-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/app-store";

function BackArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
      aria-hidden="true"
    >
      <path d="M2 12 11 4v4.5h11v7H11V20L2 12Z" />
    </svg>
  );
}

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
  const pathname = usePathname() || "/";
  const router = useRouter();
  const showBackButton = pathname !== "/";

  const menuOpen = useAppStore((state) => state.menuOpen);
  const toggleMenu = useAppStore((state) => state.toggleMenu);
  const searchQuery = useAppStore((state) => state.searchQuery);
  const setSearchQuery = useAppStore((state) => state.setSearchQuery);
  const darkMode = useAppStore((state) => state.darkMode);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);
  const loggedIn = useAppStore((state) => state.loggedIn);
  const logout = useAppStore((state) => state.logout);
  const clearLoginError = useAppStore((state) => state.clearLoginError);
  const inAppDepth = useAppStore((state) => state.inAppDepth);
  const incrementDepth = useAppStore((state) => state.incrementDepth);
  const decrementDepth = useAppStore((state) => state.decrementDepth);

  function handleBack() {
    if (inAppDepth > 0) {
      decrementDepth();
      router.back();
      return;
    }
    router.push("/");
  }

  return (
    <header className="grid grid-cols-1 items-center gap-3 border-b border-border px-6 py-3 md:grid-cols-[1fr_minmax(240px,420px)_1fr]">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="메뉴"
          aria-expanded={menuOpen}
          onClick={toggleMenu}
          className={
            menuOpen
              ? "border border-foreground/70 bg-muted/70"
              : "border border-transparent"
          }
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="lg"
            className="gap-2 px-3 text-base font-semibold whitespace-nowrap"
            render={
              <Link
                href="/"
                onClick={() => {
                  if (pathname !== "/") incrementDepth();
                }}
              />
            }
          >
            <Home className="size-6 shrink-0" aria-hidden="true" />
            Tweek
          </Button>
          {showBackButton && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="이전 화면으로"
              onClick={handleBack}
              className="-ml-1"
            >
              <BackArrowIcon />
            </Button>
          )}
        </div>
      </div>

      <div className="relative w-full">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          placeholder="search"
          aria-label="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="h-9 rounded-full border-foreground/70 pl-9"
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
          className="border-border bg-background text-foreground hover:bg-muted"
        >
          {darkMode ? (
            <Sun className="size-4" aria-hidden="true" />
          ) : (
            <Moon className="size-4" aria-hidden="true" />
          )}
        </Button>
        {loggedIn ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-foreground/70 px-4"
            onClick={logout}
          >
            로그아웃
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="border-foreground/70 px-4"
            render={
              <Link
                href="/login"
                onClick={() => {
                  clearLoginError();
                  if (pathname !== "/login") incrementDepth();
                }}
              />
            }
          >
            로그인
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="border-foreground/70 px-4"
        >
          Button
        </Button>
      </div>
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
