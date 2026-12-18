"use client";

import { useEffect, type ReactNode } from "react";
import { MailModal } from "@/components/mail-modal";
import { NavigationHeader } from "@/components/navigation";
import { PageBreadcrumb } from "@/components/page-breadcrumb";
import { useAppStore } from "@/store/app-store";

export function AppShell({ children }: { children: ReactNode }) {
  const darkMode = useAppStore((state) => state.darkMode);

  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <NavigationHeader />
      <PageBreadcrumb />

      <div className="flex flex-1 gap-6 p-6">
        {children}
      </div>

      <MailModal recipientEmail="well@cometweek.com" />
    </div>
  );
}
