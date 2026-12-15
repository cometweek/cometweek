import { FileUploadCard } from "@/components/file-upload-card";

export default function FeatureExtractionPage() {
  return (
    <main className="flex min-w-0 flex-1 justify-center pt-2">
      <div className="flex w-full max-w-5xl flex-col gap-6">
        <FileUploadCard />
      </div>
    </main>
  );
}
