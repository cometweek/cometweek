import { useEffect, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";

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
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
          open
            ? "bg-muted text-foreground"
            : "text-foreground/80 hover:bg-muted hover:text-foreground"
        }`}
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-[#1c3534] dark:text-[#8be3c9] dark:ring-emerald-500/25">
          {triggerIcon}
        </span>
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={menuAriaLabel}
          className="absolute top-0 left-full z-40 ml-2 w-52 rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-lg"
        >
          <p className="px-2 pb-2 text-xs font-semibold text-muted-foreground">
            {label}
          </p>
          <ul className="flex flex-col gap-0.5">
            {items.map(({ name, href, icon: Icon }) => (
              <li key={name}>
                <a
                  role="menuitem"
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
        </div>
      )}
    </div>
  );
}
