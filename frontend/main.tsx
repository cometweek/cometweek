// 메인 TSX
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  AtSign,
  Calendar,
  Home,
  Mail,
  Menu,
  Search,
} from "lucide-react";
import "./index.css";
import titanicIcon from "./assets/titanic-icon.png";
import { LoginForm } from "@/components/login-form";
import { MailModal } from "@/components/mail-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginResponse = {
  ok?: boolean;
  access_token?: string;
  detail?: string;
};

type Page = "main" | "login" | "titanic";

const PAGE_PATHS: Record<Page, string> = {
  main: "/",
  login: "/login",
  titanic: "/titanic",
};

function getPageFromPathname(pathname: string): Page {
  if (pathname === "/titanic") return "titanic";
  if (pathname === "/login") return "login";
  return "main";
}

const SIDEBAR_ITEMS = ["Item One", "Item Two", "Item Three"] as const;
const SEGMENT_TABS = ["One", "Two", "Three"] as const;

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

function App() {
  const [page, setPage] = useState<Page>(() =>
    getPageFromPathname(window.location.pathname)
  );
  const [loggedIn, setLoggedIn] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [menuOpen, setMenuOpen] = useState(true);
  const [mailModalOpen, setMailModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] =
    useState<(typeof SIDEBAR_ITEMS)[number]>("Item One");
  const [selectedTab, setSelectedTab] =
    useState<(typeof SEGMENT_TABS)[number]>("One");
  const [checked, setChecked] = useState(false);
  const [dateValue, setDateValue] = useState("");

  useEffect(() => {
    const handlePopState = () => {
      setPage(getPageFromPathname(window.location.pathname));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigate(nextPage: Page) {
    const nextPath = PAGE_PATHS[nextPage];
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, "", nextPath);
    }
    setPage(nextPage);
  }

  async function handleLogin(credentials: { email: string; password: string }) {
    setLoginError(null);
    setLoggingIn(true);

    try {
      const response = await fetch("http://127.0.0.1:8080/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data: LoginResponse = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok || !data.access_token) {
        setLoginError(data.detail || "아이디 또는 비밀번호를 확인해 주세요.");
        return;
      }

      setLoggedIn(true);
      navigate("main");
    } catch {
      setLoginError("백엔드 서버에 연결할 수 없습니다.");
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    setLoggedIn(false);
    setLoginError(null);
  }

  if (page === "titanic") {
    return <main className="min-h-svh bg-background" />;
  }

  if (page === "login") {
    return (
      <main className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
        <div className="flex w-full max-w-sm flex-col gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-fit"
            onClick={() => {
              setLoginError(null);
              navigate("main");
            }}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            메인으로 돌아가기
          </Button>
          <LoginForm
            onLogin={handleLogin}
            error={loginError}
            submitting={loggingIn}
          />
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="grid grid-cols-1 items-center gap-3 border-b border-border px-6 py-3 md:grid-cols-[1fr_minmax(240px,420px)_1fr]">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="메뉴"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={
              menuOpen
                ? "border border-foreground/70 bg-muted/70"
                : "border border-transparent"
            }
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
          <div className="flex items-center whitespace-nowrap">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="홈"
              onClick={() => navigate("main")}
            >
              <Home className="size-5" aria-hidden="true" />
            </Button>{" "}
            Tweek
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1.5 whitespace-nowrap"
            onClick={() => navigate("titanic")}
          >
            <img
              src={titanicIcon}
              alt=""
              className="size-5 shrink-0 object-contain"
            />
            타이타닉
          </Button>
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
        <div className="flex items-center justify-end gap-2">
          {loggedIn ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-foreground/70 px-4"
              onClick={handleLogout}
            >
              로그아웃
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-foreground/70 px-4"
              onClick={() => {
                setLoginError(null);
                navigate("login");
              }}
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

      <main className="flex flex-1 gap-6 p-6">
        <div className="flex w-60 shrink-0 flex-col gap-4">
          {menuOpen && (
            <section
              aria-label="햄버거 메뉴"
              className="relative rounded-2xl border border-border bg-card p-3 shadow-lg"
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
                </ul>
              </nav>
            </section>
          )}
          <aside
            aria-label="사이드바 메뉴"
            className="flex-1 border border-foreground/70 bg-card p-3"
          >
            <ul className="flex flex-col gap-1">
              {SIDEBAR_ITEMS.map((item) => {
                const active = selectedItem === item;
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className={`w-full rounded px-2 py-1.5 text-left text-sm transition-colors ${active
                          ? "bg-muted font-medium text-foreground"
                          : "text-foreground/80 hover:bg-muted/60"
                        }`}
                    >
                      {item}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h4 style={{ margin: 0 }}>Quiz 01. 타이타닉호에 탄 승객은 총 몇 명인가요?</h4>
          <button
            type="button"
            style={{
              background: "transparent",
              border: "1px solid currentColor",
              color: "inherit",
              padding: "4px 8px",
              whiteSpace: "nowrap",
              cursor: "pointer",
            }}
          >
            정답 확인
          </button>
        </div>
        <section className="flex flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div
                role="tablist"
                aria-label="보기 탭"
                className="inline-flex w-fit overflow-hidden rounded-md border border-foreground/70 bg-background shadow-xs"
              >
                {SEGMENT_TABS.map((tab) => {
                  const active = selectedTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedTab(tab)}
                      className={`border-r border-foreground/70 px-4 py-1.5 text-sm font-medium transition-colors last:border-r-0 ${active
                          ? "bg-sky-500 text-white"
                          : "bg-background text-foreground hover:bg-muted"
                        }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="wireframe-checkbox"
                  type="checkbox"
                  checked={checked}
                  onChange={(event) => setChecked(event.target.checked)}
                  className="size-4 rounded border border-foreground/70 accent-primary"
                />
                <Label
                  htmlFor="wireframe-checkbox"
                  className="cursor-pointer text-sm font-normal"
                >
                  Checkbox
                </Label>
              </div>
            </div>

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

          <div className="flex-1" />
        </section>
      </main>
      <MailModal
        open={mailModalOpen}
        onClose={() => setMailModalOpen(false)}
        recipientEmail="cometweek@gmail.com"
      />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
