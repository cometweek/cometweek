"use client";

import Image from "next/image";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { buildApiUrl } from "@/lib/api";

type MailView = "list" | "compose";

type SendEmailRequest = {
  to: string;
  subject: string;
  content: string;
};

type MailResponse = {
  message_id: string;
};

/** Read FastAPI's error `detail` string, if the body has one. */
function readErrorDetail(body: unknown): string | null {
  if (typeof body === "object" && body !== null && "detail" in body) {
    const { detail } = body as { detail: unknown };
    if (typeof detail === "string") return detail;
  }
  return null;
}

export function MailManager() {
  const [view, setView] = useState<MailView>("compose");
  const [recipient, setRecipient] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const payload: SendEmailRequest = {
      to: recipient.trim(),
      subject: subject.trim(),
      content: content.trim(),
    };
    if (!payload.to || !payload.subject || !payload.content) {
      setStatusMessage("받는 사람, 제목, 내용을 모두 입력해 주세요.");
      return;
    }

    setSending(true);
    setStatusMessage(null);
    try {
      const response = await fetch(buildApiUrl("/send-email"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorBody: unknown = await response.json().catch(() => null);
        setStatusMessage(readErrorDetail(errorBody) ?? "메일 발송에 실패했습니다.");
        return;
      }
      const result = (await response.json()) as MailResponse;
      if (!result.message_id) {
        setStatusMessage("메일 발송 결과를 확인하지 못했습니다.");
        return;
      }
      setRecipient("");
      setSubject("");
      setContent("");
      setStatusMessage(`${payload.to}에게 메일을 보냈습니다.`);
    } catch {
      setStatusMessage("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end gap-4 pt-16 md:pt-20">
        <h1 className="relative text-6xl leading-none font-bold tracking-tight md:text-7xl">
          {/*
            보내주신 그림의 비율 그대로: 글자 크기(em)에 맞춰 커지고 줄어든다.
            그림 아래쪽 경계가 "메" 글자 윗선이고, 앞발만 글자 위에 걸친다.
          */}
          <Image
            src="/assets/nabi-mail.png"
            alt="메일함을 들고 빼꼼 내다보는 메일 관리자 나비"
            width={410}
            height={316}
            priority
            className="pointer-events-none absolute -top-[1.08em] -left-[0.03em] h-[1.36em] w-auto max-w-none select-none"
          />
          메일 관리
        </h1>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={view === "list" ? "default" : "outline"}
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
          >
            메일 목록
          </Button>
          <Button
            type="button"
            size="sm"
            variant={view === "compose" ? "default" : "outline"}
            aria-pressed={view === "compose"}
            onClick={() => setView("compose")}
          >
            메일 쓰기
          </Button>
        </div>
      </header>

      {view === "list" ? (
        <p className="rounded-xl border border-border p-6 text-sm text-muted-foreground">
          아직 메일 목록이 없습니다.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mail-recipient">받는 사람</Label>
            <Input
              id="mail-recipient"
              type="email"
              placeholder="받는 사람 이메일"
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
              required
              className="h-10"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mail-subject">제목</Label>
            <Input
              id="mail-subject"
              placeholder="제목"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              required
              className="h-10"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mail-content">내용</Label>
            <Textarea
              id="mail-content"
              rows={12}
              placeholder="내용을 입력하세요"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              required
              className="min-h-64 resize-y"
            />
          </div>
          {statusMessage && <p className="text-sm text-muted-foreground">{statusMessage}</p>}
          <div className="flex justify-end">
            <Button type="submit" size="lg" className="px-6" disabled={sending}>
              {sending ? "보내는 중…" : "보내기"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
