import Image from "next/image";
import { TitanicDashboard } from "@/components/titanic-dashboard";

export default function TitanicPage() {
  return (
    <main className="flex min-w-0 flex-1 justify-center pt-2">
      <div className="flex w-full max-w-5xl flex-col gap-6">
        <Image
          src="/assets/titanic-hero.jpg"
          alt="타이타닉 히어로 이미지"
          width={1200}
          height={675}
          priority
          className="block h-auto w-full rounded-2xl"
        />
        <TitanicDashboard />
      </div>
    </main>
  );
}
