// 챗 컴포넌트
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Message = { role: string; text: string };

type ChatResponse = { answer: string };

export default function Chat() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);

  const conversation = useRef<HTMLElement>(null);

  useEffect(() => {
    const panel = conversation.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [messages, sending]);

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || sending) return;

    setMessages((previous) => [...previous, { role: "나", text }]);
    setQuestion("");
    setSending(true);

    try {
      const response = await fetch("http://127.0.0.1:8080/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (!response.ok) throw new Error("요청 실패");

      const { answer }: ChatResponse = await response.json();
      setMessages((previous) => [
        ...previous,
        { role: "비서님", text: answer },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        { role: "오류", text: "백엔드에 연결할 수 없습니다." },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <section
        ref={conversation}
        role="log"
        aria-label="대화 기록"
        style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowWrap: "anywhere" }}
      >
        {messages.map((message, index) => (
          <article
            key={index}
            aria-label={message.role === "나" ? "내 질문" : message.role}
            style={{
              marginBlock: message.role === "나" ? "24px 12px" : "0 24px",
              whiteSpace: "pre-wrap",
              lineHeight: 1.6,
              ...(message.role === "나" && {
                width: "fit-content",
                maxWidth: "80%",
                marginLeft: "auto",
                background: "#edf2f7",
                borderRadius: 12,
                padding: "8px 12px",
              }),
            }}
          >
            {message.role !== "나" && <strong>{message.role}</strong>}
            <div>{message.text}</div>
          </article>
        ))}
        {sending && <p>비서님이 답변을 준비하고 있습니다.</p>}
      </section>
      <form
        onSubmit={sendQuestion}
        className="flex items-center gap-2 border-t pt-3 pb-2"
      >
        <Label htmlFor="question" className="shrink-0 text-sm font-semibold">
          질문
        </Label>
        <Input
          id="question"
          placeholder="한국의 화폐 단위는 뭐야?"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
          className="h-10 flex-1 border-muted-foreground/30 bg-background px-3 shadow-xs"
        />
        <Button
          disabled={sending}
          type="submit"
          size="lg"
          className="h-10 px-4 font-medium shadow-xs"
        >
          <SendHorizontal className="size-4" aria-hidden="true" />
          {sending ? "응답 대기 중" : "보내기"}
        </Button>
      </form>
    </div>
  );
}
