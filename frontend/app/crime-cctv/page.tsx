import { CrimeCctvReport } from "@/components/crime-cctv-report";

export default function CrimeCctvPage() {
  return (
    <main className="flex min-w-0 flex-1 justify-center pt-2">
      <div className="flex w-full max-w-6xl flex-col gap-6">
        <CrimeCctvReport />
      </div>
    </main>
  );
}
