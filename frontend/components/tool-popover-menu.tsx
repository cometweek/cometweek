"use client";

import type { ComponentType, ReactNode } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

export type ToolLinkItem = {
  name: string;
  href: string;
  icon: ComponentType;
};

type ToolPopoverMenuProps = {
  label: string;
  menuAriaLabel: string;
  triggerIcon: ReactNode;
  items: readonly ToolLinkItem[];
};

export function ToolPopoverMenu({
  label,
  menuAriaLabel,
  triggerIcon,
  items,
}: ToolPopoverMenuProps) {
  return (
    <Popover>
      <PopoverTrigger className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground data-popup-open:bg-muted data-popup-open:text-foreground">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-[#1c3534] dark:text-[#8be3c9] dark:ring-emerald-500/25">
          {triggerIcon}
        </span>
        <span>{label}</span>
      </PopoverTrigger>

      <PopoverContent
        side="right"
        align="start"
        sideOffset={8}
        aria-label={menuAriaLabel}
        className="w-52 rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-lg"
      >
        <PopoverTitle className="px-2 pb-1 text-xs font-semibold text-muted-foreground">
          {label}
        </PopoverTitle>
        <ul className="flex flex-col gap-0.5">
          {items.map(({ name, href, icon: Icon }) => (
            <li key={name}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <Icon />
                <span>{name}</span>
              </a>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
