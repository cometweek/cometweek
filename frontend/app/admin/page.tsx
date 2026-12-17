"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/app-store";

export default function AdminPage() {
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);

  useEffect(() => {
    if (!loggedIn) {
      router.replace("/login");
    }
  }, [loggedIn, router]);

  if (!loggedIn) {
    return null;
  }

  return (
    <main className="flex-1 p-6">
      <h1 className="text-lg font-semibold">관리자 모드</h1>
    </main>
  );
}
