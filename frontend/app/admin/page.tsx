"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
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
    <main className="flex flex-1 items-center justify-center p-6">
      <h1 className="text-5xl font-bold tracking-tight md:text-7xl">
        관리자 모드
      </h1>
    </main>
  );
}
