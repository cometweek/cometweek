import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Check, Copy, FileText, Mail, Paperclip, X } from "lucide-react";

type MailModalProps = {
  open: boolean;
  onClose: () => void;
  recipientEmail?: string;
};

const MAX_ATTACHMENTS = 3;

export function MailModal({
  open,
  onClose,
  recipientEmail = "cometweek@gmail.com",
}: MailModalProps) {
  const [replyEmail, setReplyEmail] = useState("");
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!open) return null;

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sender = replyEmail.trim();
    const bodyText = message.trim();
    if (!sender || !bodyText) return;

    const subject = encodeURIComponent(`[ComeTweek 문의] ${sender}`);
    const attachmentNote =
      attachments.length > 0
        ? `\n\n[선택한 첨부파일: ${attachments.map((f) => f.name).join(", ")}]`
        : "";
    const body = encodeURIComponent(
      `회신받을 이메일: ${sender}\n\n${bodyText}${attachmentNote}`
    );

    window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
    setStatusMessage(
      attachments.length > 0
        ? "메일 앱이 열렸습니다. 선택한 첨부파일은 메일 앱에서 직접 첨부해 주세요."
        : "메일 앱이 열렸습니다."
    );
  }

  const canSubmit = replyEmail.trim().length > 0 && message.trim().length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-700/80 bg-[#111b24] p-6 text-slate-100 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-sky-400">
              <Mail className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="mail-modal-title" className="text-lg font-bold">
                메일 보내기
              </h2>
              <p className="mt-0.5 text-sm text-slate-400">
                아래에서 바로 보내거나, 본인 메일함에서 직접 발송하셔도 됩니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 rounded-lg border border-slate-700/80 bg-[#0d151d] p-4">
          <p className="text-xs text-slate-400">
            받는 사람 · 클릭하면 메일 주소가 복사됩니다
          </p>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="mt-2 inline-flex items-center gap-2 text-base font-bold text-white underline underline-offset-4 transition-colors hover:text-sky-300"
          >
            <span>{recipientEmail}</span>
            {copied ? (
              <Check className="size-4 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="size-4 text-slate-400" aria-hidden="true" />
            )}
            {copied && (
              <span className="text-xs font-normal text-emerald-400 no-underline">
                복사됨
              </span>
            )}
          </button>
          <p className="mt-2 text-xs text-slate-400">
            메일 주소를 복사해 본인 메일함에서 발송하셔도 됩니다. 아래 양식을
            이용하면 ComeTweek에게 바로 전송됩니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="reply-email"
              className="text-xs font-medium text-slate-300"
            >
              회신받을 이메일
            </label>
            <input
              id="reply-email"
              type="email"
              placeholder="you@example.com"
              value={replyEmail}
              onChange={(event) => setReplyEmail(event.target.value)}
              required
              className="h-10 rounded-lg border border-slate-700/80 bg-[#0d151d] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mail-message"
              className="text-xs font-medium text-slate-300"
            >
              내용
            </label>
            <textarea
              id="mail-message"
              rows={5}
              placeholder="전달할 내용을 입력하세요"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              className="resize-none rounded-lg border border-slate-700/80 bg-[#0d151d] p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-slate-400">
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
              <button
                type="button"
                disabled={attachments.length >= MAX_ATTACHMENTS}
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0d151d] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Paperclip className="size-3.5" aria-hidden="true" />
                이미지 선택
              </button>
              <button
                type="button"
                disabled={attachments.length >= MAX_ATTACHMENTS}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0d151d] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileText className="size-3.5" aria-hidden="true" />
                파일 선택
              </button>
            </div>

            {attachments.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {attachments.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs text-slate-200"
                  >
                    <span className="max-w-44 truncate">{file.name}</span>
                    <button
                      type="button"
                      aria-label={`${file.name} 제거`}
                      onClick={() => handleRemoveAttachment(index)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {statusMessage && (
            <p className="text-xs text-sky-300">{statusMessage}</p>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-lg bg-slate-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-500 disabled:cursor-not-allowed disabled:bg-slate-700/60 disabled:text-slate-400"
            >
              보내기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
