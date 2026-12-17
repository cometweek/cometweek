"use client";

import { useEffect, type ReactNode } from "react";
import { MailModal } from "@/components/mail-modal";
import { HamburgerMenu, NavigationHeader } from "@/components/navigation";
import { useAppStore } from "@/store/app-store";

export function AppShell({ children }: { children: ReactNode }) {
  const darkMode = useAppStore((state) => state.darkMode);
  const menuOpen = useAppStore((state) => state.menuOpen);

  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <NavigationHeader />

      <div className="flex flex-1 gap-6 p-6">
        {menuOpen && (
          <div className="flex shrink-0 flex-col items-start gap-4">
            <HamburgerMenu />
          </div>
        )}

        {children}
      </div>

      <MailModal recipientEmail="cometweek@gmail.com" />
    </div>
  );
}
