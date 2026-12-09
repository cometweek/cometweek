"use client";

import { useId } from "react";
import { Bot } from "lucide-react";
import { ToolPopoverMenu, type ToolLinkItem } from "@/components/tool-popover-menu";

function ChatGptIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0 text-foreground"
      aria-hidden="true"
    >
      <path d="M12 3.2a3.7 3.7 0 0 1 3.3 2 3.7 3.7 0 0 1 4.6 3.5 3.7 3.7 0 0 1 .4 4.8 3.7 3.7 0 0 1-2.5 5 3.7 3.7 0 0 1-4.6 2.1 3.7 3.7 0 0 1-5-1.1 3.7 3.7 0 0 1-3.8-3.8 3.7 3.7 0 0 1-.2-4.8 3.7 3.7 0 0 1 2.7-4.9A3.7 3.7 0 0 1 12 3.2Z" />
      <polygon points="12,8.8 14.8,10.4 14.8,13.6 12,15.2 9.2,13.6 9.2,10.4" />
      <path d="M12 3.2v5.6M19.9 8.7l-5.1 1.7M17.8 18.5l-3-4.9M6.2 18.5l3-4.9M4.1 8.7l5.1 1.7M12 20.8v-5.6" />
    </svg>
  );
}

function ClaudeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#D97757"
      strokeWidth={2}
      strokeLinecap="round"
      className="size-5 shrink-0"
      aria-hidden="true"
    >
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4M8.5 3.8l7 16.4M15.5 3.8l-7 16.4M3.8 8.5l16.4 7M20.2 8.5l-16.4 7" />
    </svg>
  );
}

function GeminiIcon() {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBBC05" />
          <stop offset="35%" stopColor="#EA4335" />
          <stop offset="70%" stopColor="#4285F4" />
          <stop offset="100%" stopColor="#34A853" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradientId})`}
        d="M12 2c.6 5.3 4.7 9.4 10 10-5.3.6-9.4 4.7-10 10-.6-5.3-4.7-9.4-10-10 5.3-.6 9.4-4.7 10-10Z"
      />
    </svg>
  );
}

function GrokIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className="size-5 shrink-0 text-foreground"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7" />
      <path d="M4.5 19.5 19.5 4.5" />
    </svg>
  );
}

function HuggingFaceIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="11.5" r="8.5" fill="#FFCC4D" />
      <circle cx="9.2" cy="9.8" r="1.1" fill="#3B2314" />
      <circle cx="14.8" cy="9.8" r="1.1" fill="#3B2314" />
      <path
        d="M8.8 13a3.6 3.6 0 0 0 6.4 0"
        fill="none"
        stroke="#3B2314"
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <ellipse cx="6.2" cy="12" rx="1.6" ry="1.1" fill="#F97316" opacity={0.5} />
      <ellipse cx="17.8" cy="12" rx="1.6" ry="1.1" fill="#F97316" opacity={0.5} />
      <path
        d="M4.5 15.5c1-1.5 2.7-1.7 3.8-.6.7.7.9 1.9.1 2.9-.8 1-2.5.8-3.5-.3-.6-.6-.8-1.4-.4-2Zm15 0c-1-1.5-2.7-1.7-3.8-.6-.7.7-.9 1.9-.1 2.9.8 1 2.5.8 3.5-.3.6-.6.8-1.4.4-2Z"
        fill="#FBBF24"
        stroke="#D97706"
        strokeWidth={0.8}
      />
    </svg>
  );
}

function HiggsfieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#D4FF00" />
      <path
        d="M7 10.5c1.5-2.5 3.5-2.5 3.2 0-.4 3-2.4 5-1.2 6 1.2 1 3.8-2 5.4-4.2 1.1-1.5 2.4-1 2 .8-.4 1.6-1.4 3.4.3 3.4"
        fill="none"
        stroke="#111827"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function OllamaIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0 text-foreground"
      aria-hidden="true"
    >
      <path d="M8 7.5 6.8 3.5 9.8 6c1.4-.4 3-.4 4.4 0l3-2.5L16 7.5c1.6 1.4 2.5 3.4 2.5 5.6 0 4.1-2.9 7.4-6.5 7.4s-6.5-3.3-6.5-7.4c0-2.2.9-4.2 2.5-5.6Z" />
      <circle cx="9.6" cy="12" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="14.4" cy="12" r="0.8" fill="currentColor" stroke="none" />
      <path d="M10.8 14.8c.7.6 1.7.6 2.4 0" />
    </svg>
  );
}

const AI_TOOLS: readonly ToolLinkItem[] = [
  { name: "ChatGPT", href: "https://chatgpt.com", icon: ChatGptIcon },
  { name: "Claude", href: "https://claude.ai", icon: ClaudeIcon },
  { name: "Gemini", href: "https://gemini.google.com", icon: GeminiIcon },
  { name: "Grok", href: "https://grok.com", icon: GrokIcon },
  {
    name: "Hugging Face",
    href: "https://huggingface.co",
    icon: HuggingFaceIcon,
  },
  { name: "Higgsfield", href: "https://higgsfield.ai", icon: HiggsfieldIcon },
  { name: "Ollama", href: "https://ollama.com", icon: OllamaIcon },
];

export function AiToolsMenu() {
  return (
    <ToolPopoverMenu
      label="AI 도구"
      menuAriaLabel="AI 도구 목록"
      triggerIcon={<Bot className="size-4" aria-hidden="true" />}
      items={AI_TOOLS}
    />
  );
}
