"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/app-store";

export default function MainPage() {
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);
  const authHydrated = useAppStore((state) => state.authHydrated);
  const dateValue = useAppStore((state) => state.dateValue);
  const setDateValue = useAppStore((state) => state.setDateValue);

  useEffect(() => {
    if (authHydrated && loggedIn) {
      router.replace("/admin");
    }
  }, [authHydrated, loggedIn, router]);

  if (authHydrated && loggedIn) {
    return null;
  }

  return (
    <main className="flex flex-1 gap-6">
      <section className="flex flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-start justify-end gap-4">
          <div className="flex items-center gap-2">
            <Input
              type="text"
              value={dateValue}
              onChange={(event) => setDateValue(event.target.value)}
              placeholder="  /  /  "
              aria-label="날짜 입력"
              className="h-9 w-28 rounded-none border-foreground/70 text-center font-mono text-sm"
            />
            <Calendar
              className="size-6 shrink-0 text-foreground"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex-1" />
      </section>
    </main>
  );
}
