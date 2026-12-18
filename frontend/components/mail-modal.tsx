"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Check, Copy, FileText, Mail, Paperclip, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { buildApiUrl } from "@/lib/api";
import { useAppStore } from "@/store/app-store";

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

type MailModalProps = {
  recipientEmail?: string;
};

const MAX_ATTACHMENTS = 3;

export function MailModal({
  recipientEmail = "well@cometweek.com",
}: MailModalProps) {
  const open = useAppStore((state) => state.mailModalOpen);
  const setOpen = useAppStore((state) => state.setMailModalOpen);

  const [replyEmail, setReplyEmail] = useState("");
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(recipientEmail);
      setCopied(true);
    } catch {
      setStatusMessage("클립보드 복사에 실패했습니다. 주소를 직접 복사해 주세요.");
    }
  }

  function handleAttachmentChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    if (picked.length > 0) {
      setAttachments((prev) => [...prev, ...picked].slice(0, MAX_ATTACHMENTS));
      setStatusMessage(null);
    }
    event.target.value = "";
  }

  function handleRemoveAttachment(index: number) {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sender = replyEmail.trim();
    const bodyText = message.trim();
    if (!sender || !bodyText || sending) return;

    const formData = new FormData();
    formData.append("reply_email", sender);
    formData.append("message", bodyText);
    attachments.forEach((file) => formData.append("attachments", file));

    setSending(true);
    setStatusMessage(null);
    try {
      const response = await fetch(buildApiUrl("/mail/contact"), {
        method: "POST",
        body: formData,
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
      setReplyEmail("");
      setMessage("");
      setAttachments([]);
      setStatusMessage("메일을 보냈습니다. 입력하신 주소로 회신드리겠습니다.");
    } catch {
      setStatusMessage("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSending(false);
    }
  }

  const canSubmit =
    !sending && replyEmail.trim().length > 0 && message.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="bg-card p-6 text-card-foreground sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-start gap-3 pr-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
              <Mail className="size-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-lg font-bold">메일 보내기</DialogTitle>
              <DialogDescription>
                아래에서 바로 보내거나, 본인 메일함에서 직접 발송하셔도 됩니다.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-lg border border-border bg-muted/40 p-4">
          <p className="text-xs text-muted-foreground">
            받는 사람 · 클릭하면 메일 주소가 복사됩니다
          </p>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="mt-2 inline-flex items-center gap-2 text-base font-bold text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            <span>{recipientEmail}</span>
            {copied ? (
              <Check
                className="size-4 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            ) : (
              <Copy className="size-4 text-muted-foreground" aria-hidden="true" />
            )}
            {copied && (
              <span className="text-xs font-normal text-emerald-600 no-underline dark:text-emerald-400">
                복사됨
              </span>
            )}
          </button>
          <p className="mt-2 text-xs text-muted-foreground">
            메일 주소를 복사해 본인 메일함에서 발송하셔도 됩니다. 아래 양식을
            이용하면 ComeTweek에게 바로 전송됩니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reply-email" className="text-xs font-medium">
              회신받을 이메일
            </Label>
            <Input
              id="reply-email"
              type="email"
              placeholder="you@example.com"
              value={replyEmail}
              onChange={(event) => setReplyEmail(event.target.value)}
              required
              className="h-10 bg-background px-3"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mail-message" className="text-xs font-medium">
              내용
            </Label>
            <Textarea
              id="mail-message"
              rows={5}
              placeholder="전달할 내용을 입력하세요"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              className="min-h-28 resize-none bg-background p-3"
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              첨부파일 (선택, 최대 {MAX_ATTACHMENTS}개) — 이미지 또는
              PDF/TXT/DOC/HWP 첨부 가능
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleAttachmentChange}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.doc,.docx,.hwp"
                multiple
                className="hidden"
                onChange={handleAttachmentChange}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={attachments.length >= MAX_ATTACHMENTS}
                onClick={() => imageInputRef.current?.click()}
              >
                <Paperclip className="size-3.5" aria-hidden="true" />
                이미지 선택
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={attachments.length >= MAX_ATTACHMENTS}
                onClick={() => fileInputRef.current?.click()}
              >
                <FileText className="size-3.5" aria-hidden="true" />
                파일 선택
              </Button>
            </div>

            {attachments.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {attachments.map((file, index) => (
                  <li key={`${file.name}-${index}`}>
                    <Badge variant="secondary" className="gap-1.5 py-1">
                      <span className="max-w-44 truncate">{file.name}</span>
                      <button
                        type="button"
                        aria-label={`${file.name} 제거`}
                        onClick={() => handleRemoveAttachment(index)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="size-3" aria-hidden="true" />
                      </button>
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {statusMessage && (
            <p className="text-xs text-primary">{statusMessage}</p>
          )}

          <div className="flex justify-end pt-1">
            <Button type="submit" disabled={!canSubmit} size="lg" className="px-5">
              {sending ? "보내는 중…" : "보내기"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
