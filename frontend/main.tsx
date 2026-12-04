// 메인 TSX
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Sparkles } from "lucide-react";
import "./index.css";
import Chat from "./Chat";
import { LoginForm } from "@/components/login-form";

type LoginResponse = {
  ok?: boolean;
  access_token?: string;
  detail?: string;
};

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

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
    } catch {
      setLoginError("백엔드 서버에 연결할 수 없습니다.");
    } finally {
      setLoggingIn(false);
    }
  }

  if (!loggedIn) {
    return (
      <main className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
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
    <main style={{ display: "flex", flexDirection: "column", height: "calc(100dvh - 16px)", maxWidth: 760, marginInline: "auto", paddingInline: 12, boxSizing: "border-box", fontFamily: "system-ui, sans-serif" }}>
      <header className="mb-2 flex items-center gap-3 border-b py-4">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
          <Sparkles className="size-5" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">비서님</h1>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            AI 어시스턴트
          </span>
        </div>
      </header>
      <Chat />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
