// 메인 TSX
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowLeft, Calendar } from "lucide-react";
import "./index.css";
import titanicHero from "@/assets/titanic-hero.jpg";
import { LoginForm } from "@/components/login-form";
import { MailModal } from "@/components/mail-modal";
import { TitanicDashboard } from "@/components/titanic-dashboard";
import {
  HamburgerMenu,
  NavigationHeader,
  type Page,
} from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginResponse = {
  ok?: boolean;
  access_token?: string;
  detail?: string;
};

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

function App() {
  const [page, setPage] = useState<Page>(() =>
    getPageFromPathname(window.location.pathname)
  );
  const [loggedIn, setLoggedIn] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [menuOpen, setMenuOpen] = useState(true);
  const [mailModalOpen, setMailModalOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] =
    useState<(typeof SIDEBAR_ITEMS)[number]>("Item One");
  const [selectedTab, setSelectedTab] =
    useState<(typeof SEGMENT_TABS)[number]>("One");
  const [checked, setChecked] = useState(false);
  const [dateValue, setDateValue] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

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

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <NavigationHeader
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        onNavigate={navigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        loggedIn={loggedIn}
        onLoginClick={() => {
          setLoginError(null);
          navigate("login");
        }}
        onLogout={handleLogout}
      />

      <div className="flex flex-1 gap-6 p-6">
        {(menuOpen || page === "main") && (
          <div className="flex w-60 shrink-0 flex-col gap-4">
            {menuOpen && (
              <HamburgerMenu onOpenMail={() => setMailModalOpen(true)} />
            )}
            {page === "main" && (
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
                          className={`w-full rounded px-2 py-1.5 text-left text-sm transition-colors ${
                            active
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
            )}
          </div>
        )}

        {page === "titanic" && (
          <main className="flex flex-1 justify-center pt-2">
            <div className="flex w-full max-w-5xl flex-col gap-6">
              <img
                src={titanicHero}
                alt="타이타닉 히어로 이미지"
                className="block h-auto w-full rounded-2xl"
              />
              <TitanicDashboard />
            </div>
          </main>
        )}

        {page === "login" && (
          <main className="flex flex-1 items-center justify-center p-4">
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
        )}

        {page === "main" && (
          <main className="flex flex-1 gap-6">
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
                          className={`border-r border-foreground/70 px-4 py-1.5 text-sm font-medium transition-colors last:border-r-0 ${
                            active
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
        )}
      </div>

      <MailModal
        open={mailModalOpen}
        onClose={() => setMailModalOpen(false)}
        recipientEmail="cometweek@gmail.com"
      />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
