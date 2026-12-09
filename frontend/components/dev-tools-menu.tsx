"use client";

import { useId } from "react";
import Image from "next/image";
import { CodeXml } from "lucide-react";
import { ToolPopoverMenu, type ToolLinkItem } from "@/components/tool-popover-menu";

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-5 shrink-0 text-foreground"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

function CloudflareIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <path
        fill="#F38020"
        d="M16.5 16.5H6.4a2.9 2.9 0 0 1-.4-5.76 4.4 4.4 0 0 1 8.54-1.25 3.1 3.1 0 0 1 4.4 2.5 2.3 2.3 0 0 1 1.76 2.24 2.27 2.27 0 0 1-2.27 2.27H16.5Z"
      />
      <path
        fill="#FAAD3F"
        d="M17.9 11.9a3.1 3.1 0 0 0-2.66-.42l-.22.64c-.16.46.08.84.56.86l3.4.14a2.26 2.26 0 0 1 1.72 3.38h-4.2l.4-4.6Z"
      />
    </svg>
  );
}

function VercelIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-5 shrink-0 text-foreground"
      aria-hidden="true"
    >
      <polygon points="12,4 21,19.5 3,19.5" />
    </svg>
  );
}

function NeonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <path
        fill="#00E599"
        d="M5 4h11.5A3.5 3.5 0 0 1 20 7.5V20l-6-5.8V19H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm2.5 3v9.2l5.2-5.1 4.3 4.2V7.5a.5.5 0 0 0-.5-.5H7.5Z"
      />
    </svg>
  );
}

function DockerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <g fill="#1D63ED">
        <rect x="4" y="10" width="2.4" height="2" rx="0.3" />
        <rect x="7" y="10" width="2.4" height="2" rx="0.3" />
        <rect x="10" y="10" width="2.4" height="2" rx="0.3" />
        <rect x="13" y="10" width="2.4" height="2" rx="0.3" />
        <rect x="7" y="7.4" width="2.4" height="2" rx="0.3" />
        <rect x="10" y="7.4" width="2.4" height="2" rx="0.3" />
        <rect x="13" y="7.4" width="2.4" height="2" rx="0.3" />
        <rect x="10" y="4.8" width="2.4" height="2" rx="0.3" />
        <path d="M2.2 13h15.2c1.2 0 2-.5 2.4-1.3.4.3 1.1.3 1.6-.1.4-.4.3-1.2-.2-1.6-.6.1-1.3.5-1.6 1-.3-.8-1-1.3-1.7-1.4-.3.7-.3 1.6.1 2.2-.6.4-1.3.5-2 .5H2.2c0 3.7 2.8 6.4 7.3 6.4 4.8 0 8.2-2.2 9.9-6.2-.7-.1-1.4.2-1.8.5" />
      </g>
    </svg>
  );
}

function KubernetesIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <polygon
        fill="#326CE5"
        points="12,2.5 19.4,6.1 21.2,14.1 16.1,20.5 7.9,20.5 2.8,14.1 4.6,6.1"
      />
      <circle
        cx="12"
        cy="12.2"
        r="3.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={1.4}
      />
      <path
        stroke="#FFFFFF"
        strokeWidth={1.3}
        strokeLinecap="round"
        d="M12 6.6v2.4M16.4 8.7l-1.9 1.5M17.4 13.5l-2.3-.5M14.4 17.2l-1-2.1M9.6 17.2l1-2.1M6.6 13.5l2.3-.5M7.6 8.7l1.9 1.5"
      />
    </svg>
  );
}

function AwsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <text
        x="12"
        y="12.5"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
        fill="currentColor"
        className="text-foreground"
      >
        aws
      </text>
      <path
        d="M5.5 15.2c3.8 2.6 8.6 2.6 12.6.2"
        fill="none"
        stroke="#FF9900"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <path
        d="m16.6 14.3 2 .8-.5 2"
        fill="none"
        stroke="#FF9900"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SupabaseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
      <path
        fill="#3ECF8E"
        d="M13.3 21.1c-.5.7-1.6.3-1.6-.5v-7.4h7.1c1.3 0 2 1.5 1.2 2.5l-6.7 5.4Z"
      />
      <path
        fill="#249361"
        d="M13.3 21.1c-.5.7-1.6.3-1.6-.5v-7.4h7.1c1.3 0 2 1.5 1.2 2.5l-6.7 5.4Z"
        opacity={0.35}
      />
      <path
        fill="#3ECF8E"
        d="M10.7 2.9c.5-.7 1.6-.3 1.6.5v7.4H5.2c-1.3 0-2-1.5-1.2-2.5l6.7-5.4Z"
      />
    </svg>
  );
}

function LangcookIcon() {
  return (
    <Image
      src="/assets/langcook-icon.png"
      alt=""
      width={20}
      height={20}
      className="size-5 shrink-0 object-contain"
    />
  );
}

function NextJsIcon() {
  const maskId = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0 text-foreground"
      aria-hidden="true"
    >
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <path
            d="M19.4 20.5 9.68 8H8v8h1.35V9.71l8.95 11.59Z"
            fill="black"
          />
          <rect x="14.78" y="8" width="1.33" height="5.6" fill="black" />
        </mask>
      </defs>
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

const DEV_TOOLS: readonly ToolLinkItem[] = [
  { name: "GitHub", href: "https://github.com", icon: GitHubIcon },
  {
    name: "Cloudflare",
    href: "https://www.cloudflare.com",
    icon: CloudflareIcon,
  },
  { name: "Vercel", href: "https://vercel.com", icon: VercelIcon },
  { name: "Neon", href: "https://neon.tech", icon: NeonIcon },
  { name: "Docker", href: "https://www.docker.com", icon: DockerIcon },
  {
    name: "Kubernetes",
    href: "https://kubernetes.io",
    icon: KubernetesIcon,
  },
  { name: "AWS", href: "https://aws.amazon.com", icon: AwsIcon },
  { name: "Supabase", href: "https://supabase.com", icon: SupabaseIcon },
  { name: "Langcook", href: "https://langcook.com", icon: LangcookIcon },
  { name: "Next.js", href: "https://nextjs.org", icon: NextJsIcon },
];

export function DevToolsMenu() {
  return (
    <ToolPopoverMenu
      label="개발 도구"
      menuAriaLabel="개발 도구 목록"
      triggerIcon={<CodeXml className="size-4" aria-hidden="true" />}
      items={DEV_TOOLS}
    />
  );
}
