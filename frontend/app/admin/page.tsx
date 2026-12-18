"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AgentOffice } from "@/components/agent-office";
import { useAppStore } from "@/store/app-store";

export default function AdminPage() {
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);
  const authHydrated = useAppStore((state) => state.authHydrated);

  useEffect(() => {
    if (authHydrated && !loggedIn) {
      router.replace("/login");
    }
  }, [authHydrated, loggedIn, router]);

  if (!authHydrated || !loggedIn) {
    return null;
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col p-4 md:p-6">
      <AgentOffice />
    </main>
  );
}
