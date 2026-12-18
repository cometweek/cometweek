"use client";

import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { buildApiUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

type AnimalKey = "squirrel" | "bear" | "rabbit" | "cat" | "fox" | "penguin" | "owl";
type StatusKey = "working" | "meeting" | "reviewing" | "break";
type RoleIconKey = "mail";

type AgentMember = {
  agent_id: string;
  name: string;
  animal: AnimalKey;
  role: string;
  status: StatusKey;
  status_label: string;
  seat: number;
  workspace: AgentWorkspace | null;
  role_icon: RoleIconKey | null;
};

type AgentWorkspace = {
  label: string;
  path: string;
};

type OfficeResponse = {
  office_name: string;
  agents: AgentMember[];
};

type Palette = {
  fur: string;
  inner: string;
  muzzle: string;
  outfit: string;
  chair: string;
};

const PALETTES: Record<AnimalKey, Palette> = {
  squirrel: { fur: "#9a6240", inner: "#f2c29a", muzzle: "#f6e2c8", outfit: "#4f7c6b", chair: "#e6d3b3" },
  bear: { fur: "#b9824b", inner: "#7a5230", muzzle: "#e9cfa8", outfit: "#d1495b", chair: "#c9b79c" },
  rabbit: { fur: "#f3ece0", inner: "#f4b6c2", muzzle: "#fff8ef", outfit: "#6c8ebf", chair: "#e3c6a0" },
  cat: { fur: "#8a8f99", inner: "#f4b6c2", muzzle: "#e6e6ea", outfit: "#e0a43c", chair: "#d6c2a5" },
  fox: { fur: "#e07a3a", inner: "#3a2a20", muzzle: "#fff4ea", outfit: "#3f5d8c", chair: "#e6d3b3" },
  penguin: { fur: "#2f3a4a", inner: "#2f3a4a", muzzle: "#f7f7f2", outfit: "#2f3a4a", chair: "#c9b79c" },
  owl: { fur: "#8b6a4f", inner: "#5e4635", muzzle: "#efe0c8", outfit: "#7a9e5a", chair: "#d6c2a5" },
};

const STATUS_COLORS: Record<StatusKey, { fill: string; badge: string }> = {
  working: { fill: "#34d399", badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" },
  meeting: { fill: "#38bdf8", badge: "bg-sky-500/15 text-sky-600 dark:text-sky-300" },
  reviewing: { fill: "#fbbf24", badge: "bg-amber-500/15 text-amber-600 dark:text-amber-300" },
  break: { fill: "#f472b6", badge: "bg-pink-500/15 text-pink-600 dark:text-pink-300" },
};

const ANIMAL_LABELS: Record<AnimalKey, string> = {
  squirrel: "다람쥐",
  bear: "곰",
  rabbit: "토끼",
  cat: "고양이",
  fox: "여우",
  penguin: "펭귄",
  owl: "부엉이",
};

// 첫 번째 자리는 뒷줄 가운데(팀장석). 뒷줄 3석 → 앞줄 4석 순서로 앉는다.
const SEATS = [
  { x: 600, y: 360 },
  { x: 330, y: 360 },
  { x: 870, y: 360 },
  { x: 190, y: 590 },
  { x: 460, y: 590 },
  { x: 740, y: 590 },
  { x: 1010, y: 590 },
];

const SNOW = [
  [18, 22], [52, 60], [90, 30], [130, 75], [160, 40], [35, 110], [75, 135], [120, 120],
  [150, 150], [25, 150], [100, 90], [170, 100], [60, 15], [140, 15],
];

const EMPTY_ROLE = "역할 미정";

const LIGHT_COLORS = ["#fca5a5", "#fde68a", "#86efac", "#93c5fd", "#f9a8d4"];

function useOffice() {
  const [data, setData] = useState<OfficeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(buildApiUrl("/admin/agents"))
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return (await response.json()) as OfficeResponse;
      })
      .then((body) => {
        if (!cancelled) setData(body);
      })
      .catch(() => {
        if (!cancelled) setError("사무실 구성원을 불러오지 못했습니다. 백엔드 서버를 확인해 주세요.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, error };
}

function Ears({ animal, palette }: { animal: AnimalKey; palette: Palette }) {
  switch (animal) {
    case "bear":
      return (
        <>
          <circle cx={-27} cy={-26} r={13} fill={palette.fur} />
          <circle cx={27} cy={-26} r={13} fill={palette.fur} />
          <circle cx={-27} cy={-26} r={6} fill={palette.inner} />
          <circle cx={27} cy={-26} r={6} fill={palette.inner} />
        </>
      );
    case "rabbit":
      return (
        <>
          <ellipse cx={-14} cy={-56} rx={10} ry={27} fill={palette.fur} />
          <ellipse cx={14} cy={-56} rx={10} ry={27} fill={palette.fur} />
          <ellipse cx={-14} cy={-54} rx={4.5} ry={18} fill={palette.inner} />
          <ellipse cx={14} cy={-54} rx={4.5} ry={18} fill={palette.inner} />
        </>
      );
    case "cat":
      return (
        <>
          <path d="M-33,-10 L-26,-50 L-5,-32 Z" fill={palette.fur} />
          <path d="M33,-10 L26,-50 L5,-32 Z" fill={palette.fur} />
          <path d="M-27,-18 L-24,-40 L-12,-30 Z" fill={palette.inner} />
          <path d="M27,-18 L24,-40 L12,-30 Z" fill={palette.inner} />
        </>
      );
    case "fox":
      return (
        <>
          <path d="M-35,-4 L-30,-58 L-3,-32 Z" fill={palette.fur} />
          <path d="M35,-4 L30,-58 L3,-32 Z" fill={palette.fur} />
          <path d="M-29,-16 L-27,-46 L-12,-30 Z" fill={palette.inner} />
          <path d="M29,-16 L27,-46 L12,-30 Z" fill={palette.inner} />
        </>
      );
    case "squirrel":
      return (
        <>
          <path d="M-30,-16 L-25,-52 L-9,-30 Z" fill={palette.fur} />
          <path d="M30,-16 L25,-52 L9,-30 Z" fill={palette.fur} />
          <path d="M-25,-52 L-30,-60 M-25,-52 L-21,-61" stroke={palette.fur} strokeWidth={3} strokeLinecap="round" />
          <path d="M25,-52 L30,-60 M25,-52 L21,-61" stroke={palette.fur} strokeWidth={3} strokeLinecap="round" />
          <path d="M-25,-22 L-23,-42 L-14,-30 Z" fill={palette.inner} />
          <path d="M25,-22 L23,-42 L14,-30 Z" fill={palette.inner} />
        </>
      );
    case "owl":
      return (
        <>
          <path d="M-32,-18 L-34,-50 L-12,-30 Z" fill={palette.fur} />
          <path d="M32,-18 L34,-50 L12,-30 Z" fill={palette.fur} />
        </>
      );
    case "penguin":
      return null;
  }
}

function Face({ animal, palette }: { animal: AnimalKey; palette: Palette }) {
  const eye = "#2b2018";
  if (animal === "owl") {
    return (
      <>
        <circle cx={-14} cy={0} r={13} fill={palette.muzzle} />
        <circle cx={14} cy={0} r={13} fill={palette.muzzle} />
        <circle cx={-14} cy={0} r={5.5} fill={eye} />
        <circle cx={14} cy={0} r={5.5} fill={eye} />
        <circle cx={-12} cy={-2} r={1.8} fill="#fff" />
        <circle cx={16} cy={-2} r={1.8} fill="#fff" />
        <path d="M-5,12 L5,12 L0,21 Z" fill="#e8a33d" />
      </>
    );
  }
  if (animal === "penguin") {
    return (
      <>
        <ellipse cx={0} cy={8} rx={27} ry={25} fill={palette.muzzle} />
        <ellipse cx={-11} cy={2} rx={3.5} ry={4.5} fill={eye} />
        <ellipse cx={11} cy={2} rx={3.5} ry={4.5} fill={eye} />
        <path d="M-7,11 L7,11 L0,20 Z" fill="#f59e0b" />
        <ellipse cx={-20} cy={14} rx={6} ry={4} fill="#f28b8b" opacity={0.55} />
        <ellipse cx={20} cy={14} rx={6} ry={4} fill="#f28b8b" opacity={0.55} />
      </>
    );
  }
  return (
    <>
      <ellipse cx={0} cy={15} rx={animal === "fox" ? 22 : 15} ry={animal === "fox" ? 15 : 11} fill={palette.muzzle} />
      <ellipse cx={-12} cy={1} rx={3.5} ry={4.5} fill={eye} />
      <ellipse cx={12} cy={1} rx={3.5} ry={4.5} fill={eye} />
      <circle cx={-11} cy={-1} r={1.3} fill="#fff" />
      <circle cx={13} cy={-1} r={1.3} fill="#fff" />
      <ellipse cx={0} cy={10} rx={4.5} ry={3.2} fill={animal === "rabbit" || animal === "cat" ? "#e58a9a" : "#3a2a20"} />
      <path d="M-5,16 Q0,20 0,14 Q0,20 5,16" fill="none" stroke="#3a2a20" strokeWidth={1.6} strokeLinecap="round" />
      <ellipse cx={-22} cy={12} rx={6} ry={4} fill="#f28b8b" opacity={0.55} />
      <ellipse cx={22} cy={12} rx={6} ry={4} fill="#f28b8b" opacity={0.55} />
    </>
  );
}

function Tail({ animal, palette }: { animal: AnimalKey; palette: Palette }) {
  if (animal === "squirrel") {
    return (
      <path
        d="M30,-14 C95,-20 100,-120 52,-128 C18,-132 14,-92 42,-88 C64,-84 58,-44 26,-34 Z"
        fill={palette.fur}
        stroke="#6f4227"
        strokeWidth={2}
      />
    );
  }
  if (animal === "fox") {
    return (
      <>
        <path d="M28,-6 C80,-6 104,-60 84,-92 C70,-70 52,-40 22,-30 Z" fill={palette.fur} />
        <path d="M84,-92 C92,-80 94,-68 90,-58 C84,-66 80,-76 84,-92 Z" fill={palette.muzzle} />
      </>
    );
  }
  return null;
}

function Workstation({
  agent,
  x,
  y,
  selected,
  onSelect,
}: {
  agent: AgentMember;
  x: number;
  y: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const palette = PALETTES[agent.animal];

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  }

  return (
    <g
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-label={`${agent.name} · ${agent.role || EMPTY_ROLE} · ${agent.status_label}`}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      className="cursor-pointer outline-none"
    >
      {selected && (
        <ellipse cx={0} cy={78} rx={140} ry={22} fill="#fde68a" opacity={0.35} />
      )}

      {/* 의자 등받이 */}
      <rect x={-46} y={-128} width={92} height={100} rx={24} fill={palette.chair} stroke="#8b6b4a" strokeWidth={2} />

      <Tail animal={agent.animal} palette={palette} />

      {/* 몸통 */}
      <ellipse cx={0} cy={-18} rx={40} ry={36} fill={palette.outfit} />
      {agent.animal === "penguin" && <ellipse cx={0} cy={-10} rx={24} ry={26} fill={palette.muzzle} />}
      {agent.animal === "owl" && (
        <path d="M-14,-30 Q0,-20 14,-30 M-12,-18 Q0,-8 12,-18" fill="none" stroke="#5e7a44" strokeWidth={2} />
      )}

      {/* 머리 */}
      <g transform="translate(0 -80)">
        <Ears animal={agent.animal} palette={palette} />
        <circle cx={0} cy={0} r={36} fill={palette.fur} />
        <Face animal={agent.animal} palette={palette} />
      </g>

      {/* 책상 */}
      <path d="M-108,-8 L108,-8 L118,14 L-118,14 Z" fill="#d9a46a" />
      <rect x={-118} y={14} width={236} height={58} rx={4} fill="#b07a45" />
      <rect x={-104} y={24} width={70} height={38} rx={3} fill="none" stroke="#94612f" strokeWidth={2} />
      <rect x={34} y={24} width={70} height={38} rx={3} fill="none" stroke="#94612f" strokeWidth={2} />

      {/* 노트북 뒷면 */}
      <rect x={-36} y={-50} width={72} height={44} rx={5} fill="#dfe3ea" stroke="#9aa3b2" strokeWidth={1.5} />
      <circle cx={0} cy={-28} r={5} fill="#b8c0cc" />
      <rect x={-42} y={-8} width={84} height={5} rx={2} fill="#9aa3b2" />

      {/* 서류 더미와 머그컵 */}
      <rect x={-96} y={-20} width={40} height={6} rx={1} fill="#f8f5ee" stroke="#c9c2b2" />
      <rect x={-94} y={-26} width={40} height={6} rx={1} fill="#fffdf6" stroke="#c9c2b2" />
      <rect x={60} y={-30} width={18} height={22} rx={3} fill="#f4f1ea" stroke="#c9c2b2" />
      <path d="M78,-25 Q87,-20 78,-14" fill="none" stroke="#c9c2b2" strokeWidth={2.5} />

      {/* 명패 */}
      <rect x={-34} y={34} width={68} height={22} rx={4} fill="#fff7e6" stroke="#94612f" />
      <text x={0} y={50} textAnchor="middle" fontSize={14} fontWeight={700} fill="#5b3a1c">
        {agent.name}
      </text>

      {agent.role_icon && <RoleIcon icon={agent.role_icon} />}
    </g>
  );
}

/** 말풍선은 모든 책상을 그린 뒤 맨 위층에 따로 그려서 다른 책상에 가리지 않게 한다. */
function StatusBubble({ agent, x, y, selected }: { agent: AgentMember; x: number; y: number; selected: boolean }) {
  const status = STATUS_COLORS[agent.status];
  return (
    <g transform={`translate(${x} ${y - 150})`} pointerEvents="none" aria-hidden="true">
      <rect
        x={-50}
        y={-16}
        width={100}
        height={30}
        rx={15}
        fill="#ffffff"
        stroke={selected ? "#f59e0b" : "#e5e7eb"}
        strokeWidth={selected ? 3 : 1.5}
      />
      <path d="M-6,14 L0,22 L6,14 Z" fill="#ffffff" />
      <circle cx={-34} cy={-1} r={5} fill={status.fill} className={agent.status === "working" ? "animate-pulse" : undefined} />
      <text x={6} y={4} textAnchor="middle" fontSize={14} fontWeight={700} fill="#374151">
        {agent.status_label}
      </text>
    </g>
  );
}

/** 책상 위에 놓는 역할 아이콘. */
function RoleIcon({ icon }: { icon: RoleIconKey }) {
  switch (icon) {
    case "mail":
      return (
        <g transform="translate(-76 -42) rotate(-8) scale(1.25)">
          <rect x={-22} y={-15} width={44} height={30} rx={3} fill="#ffffff" stroke="#c0504d" strokeWidth={2} />
          <path d="M-22,-13 L0,4 L22,-13" fill="none" stroke="#c0504d" strokeWidth={2} strokeLinejoin="round" />
          <circle cx={0} cy={4} r={5} fill="#e11d48" />
        </g>
      );
  }
}

function OfficeBackground() {
  const windows = [40, 500, 900];
  return (
    <>
      <defs>
        <linearGradient id="office-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d2b4f" />
          <stop offset="100%" stopColor="#3b4f7a" />
        </linearGradient>
        <pattern id="office-wallpaper" width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#6b4a35" />
          <rect width="14" height="28" fill="#734f39" />
        </pattern>
        <pattern id="office-planks" width="160" height="40" patternUnits="userSpaceOnUse">
          <rect width="160" height="40" fill="#9a6a45" />
          <line x1="0" y1="39" x2="160" y2="39" stroke="#7f5535" strokeWidth="2" />
          <line x1="110" y1="0" x2="110" y2="40" stroke="#7f5535" strokeWidth="2" />
        </pattern>
      </defs>

      {/* 벽과 바닥 */}
      <rect x={0} y={0} width={1200} height={290} fill="url(#office-wallpaper)" />
      <rect x={0} y={290} width={1200} height={430} fill="url(#office-planks)" />
      <rect x={0} y={280} width={1200} height={14} fill="#3e2a1e" />

      {/* 전구 줄 */}
      <path d="M0,14 Q300,40 600,14 Q900,40 1200,14" fill="none" stroke="#2d1f16" strokeWidth={2} />
      {Array.from({ length: 16 }, (_, index) => {
        const t = (index + 0.5) / 16;
        const lx = t * 1200;
        const local = (t % 0.5) * 2;
        const ly = 14 + 52 * local * (1 - local);
        return (
          <circle key={index} cx={lx} cy={ly + 6} r={5} fill={LIGHT_COLORS[index % LIGHT_COLORS.length]} />
        );
      })}

      {/* 창문: 눈 내리는 밤 */}
      {windows.map((wx) => (
        <g key={wx} transform={`translate(${wx} 50)`}>
          <rect x={-8} y={-8} width={196} height={186} rx={6} fill="#4a3324" />
          <rect x={0} y={0} width={180} height={170} fill="url(#office-sky)" />
          {SNOW.map(([sx, sy]) => (
            <circle key={`${sx}-${sy}`} cx={sx} cy={sy} r={2.2} fill="#ffffff" opacity={0.85} />
          ))}
          <path d="M0,150 Q45,138 90,148 Q135,138 180,150 L180,170 L0,170 Z" fill="#eef2f7" />
          <rect x={86} y={0} width={8} height={170} fill="#4a3324" />
          <rect x={0} y={80} width={180} height={8} fill="#4a3324" />
          <rect x={-14} y={172} width={208} height={12} rx={3} fill="#5b3f2c" />
        </g>
      ))}

      {/* 책장 */}
      <g transform="translate(300 70)">
        <rect x={0} y={0} width={150} height={220} rx={4} fill="#7a5238" />
        {[0, 1, 2].map((row) => (
          <g key={row} transform={`translate(10 ${12 + row * 70})`}>
            <rect x={0} y={0} width={130} height={58} fill="#5a3b28" />
            {[0, 1, 2, 3, 4, 5].map((book) => (
              <rect
                key={book}
                x={6 + book * 20}
                y={10 + ((book + row) % 3) * 4}
                width={14}
                height={48 - ((book + row) % 3) * 4}
                rx={2}
                fill={["#c0504d", "#4f81bd", "#9bbb59", "#f2c14e", "#8064a2", "#e8a87c"][(book + row) % 6]}
              />
            ))}
          </g>
        ))}
      </g>

      {/* 시계 */}
      <g transform="translate(760 80)">
        <circle r={30} fill="#f5ecd9" stroke="#5b3f2c" strokeWidth={5} />
        <path d="M0,0 L0,-18 M0,0 L13,6" stroke="#3a2a20" strokeWidth={3} strokeLinecap="round" />
      </g>

      {/* 프린터 선반 */}
      <g transform="translate(720 170)">
        <rect x={0} y={60} width={140} height={60} rx={4} fill="#a8743f" />
        <rect x={20} y={20} width={100} height={42} rx={6} fill="#e5e7eb" stroke="#9ca3af" />
        <rect x={34} y={10} width={72} height={12} rx={2} fill="#f9fafb" stroke="#9ca3af" />
        <circle cx={104} cy={40} r={4} fill="#34d399" />
      </g>

      {/* 트리 */}
      <g transform="translate(1140 110)">
        <path d="M0,0 L-46,80 L46,80 Z" fill="#2f6b3f" />
        <path d="M0,40 L-56,130 L56,130 Z" fill="#2a5f38" />
        <path d="M0,90 L-64,175 L64,175 Z" fill="#245431" />
        <rect x={-10} y={175} width={20} height={20} fill="#6b4a35" />
        <path d="M0,-12 L4,-3 L13,-3 L6,3 L9,12 L0,6 L-9,12 L-6,3 L-13,-3 L-4,-3 Z" fill="#fde047" />
        {[[-14, 60], [18, 100], [-26, 140], [24, 155], [0, 120], [-6, 80]].map(([ox, oy]) => (
          <circle key={`${ox}-${oy}`} cx={ox} cy={oy} r={5} fill={oy % 20 === 0 ? "#ef4444" : "#fbbf24"} />
        ))}
      </g>

      {/* 러그 */}
      <ellipse cx={600} cy={500} rx={420} ry={120} fill="#8e3b35" />
      <ellipse cx={600} cy={500} rx={392} ry={100} fill="none" stroke="#d4b25c" strokeWidth={4} strokeDasharray="14 10" />
      <ellipse cx={600} cy={500} rx={300} ry={70} fill="none" stroke="#6f2c28" strokeWidth={6} />

      {/* 화분 */}
      {[60, 1150].map((px) => (
        <g key={px} transform={`translate(${px} 640)`}>
          <circle cx={-18} cy={-30} r={24} fill="#4c8b4a" />
          <circle cx={16} cy={-36} r={26} fill="#5aa457" />
          <circle cx={0} cy={-58} r={22} fill="#67b463" />
          <path d="M-24,-10 L24,-10 L18,40 L-18,40 Z" fill="#c26b3f" />
        </g>
      ))}
    </>
  );
}

export function AgentOffice() {
  const { data, error } = useOffice();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (error) {
    return <p className="rounded-lg border border-destructive/40 p-4 text-sm text-destructive">{error}</p>;
  }
  if (!data) {
    return <p className="p-4 text-sm text-muted-foreground">사무실 문을 여는 중…</p>;
  }

  // 책상 번호가 사무실 자리 수를 벗어나는 구성원은 그리지 않는다.
  const agents = data.agents.filter((agent) => agent.seat >= 0 && agent.seat < SEATS.length);
  // 그림은 뒷줄부터 앞줄 순서(책상 번호 순)로 그려야 앞줄이 뒷줄을 자연스럽게 가린다.
  const drawOrder = [...agents].sort((first, second) => first.seat - second.seat);
  const selected = agents.find((agent) => agent.agent_id === selectedId) ?? agents[0];

  return (
    <section className="flex w-full flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-widest text-muted-foreground">MULTI-AGENT OFFICE</p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{data.office_name}</h1>
        </div>
        <p className="text-sm text-muted-foreground">구성원 {agents.length}명 · 캐릭터를 누르면 자세히 볼 수 있습니다</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="overflow-hidden rounded-2xl border border-border bg-[#3e2a1e] shadow-lg">
          <svg viewBox="0 0 1200 720" className="block h-auto w-full" role="group" aria-label={`${data.office_name} 사무실`}>
            <OfficeBackground />
            {drawOrder.map((agent) => (
              <Workstation
                key={agent.agent_id}
                agent={agent}
                x={SEATS[agent.seat].x}
                y={SEATS[agent.seat].y}
                selected={agent.agent_id === selected?.agent_id}
                onSelect={() => setSelectedId(agent.agent_id)}
              />
            ))}
            {drawOrder.map((agent) => (
              <StatusBubble
                key={agent.agent_id}
                agent={agent}
                x={SEATS[agent.seat].x}
                y={SEATS[agent.seat].y}
                selected={agent.agent_id === selected?.agent_id}
              />
            ))}
          </svg>
        </div>

        {selected && (
          <aside className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-card-foreground">
            <div>
              <p className="text-xs text-muted-foreground">
                {ANIMAL_LABELS[selected.animal]} · {selected.agent_id}
              </p>
              <h2 className="text-2xl font-bold">{selected.name}</h2>
            </div>
            <span className={cn("w-fit rounded-full px-3 py-1 text-xs font-semibold", STATUS_COLORS[selected.status].badge)}>
              {selected.status_label}
            </span>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-xs text-muted-foreground">담당 역할</p>
                <p className="mt-1 text-base font-semibold">
                  {selected.role || <span className="font-normal text-muted-foreground">아직 없습니다.</span>}
                </p>
              </div>
              {selected.workspace && (
                <Link href={selected.workspace.path} className={cn(buttonVariants(), "w-fit")}>
                  {selected.workspace.label}
                </Link>
              )}
            </div>
          </aside>
        )}
      </div>

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {agents.map((agent) => (
          <li key={agent.agent_id}>
            <button
              type="button"
              onClick={() => setSelectedId(agent.agent_id)}
              className={cn(
                "flex w-full flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors hover:bg-muted",
                agent.agent_id === selected?.agent_id ? "border-amber-400 bg-amber-400/10" : "border-border"
              )}
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                <span className="size-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[agent.status].fill }} />
                {agent.name}
              </span>
              <span className="text-xs text-muted-foreground">{agent.role || EMPTY_ROLE}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
