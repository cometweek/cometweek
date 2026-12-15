"use client";

import { useId, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import {
  CircleAlert,
  CircleCheck,
  FileSpreadsheet,
  LoaderCircle,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buildApiUrl } from "@/lib/api";

const ACCEPTED_EXTENSIONS = [".csv", ".xlsx", ".xls"];

/** Response of POST /feature/upload (backend UploadedFileResponse). */
type UploadedFileResponse = {
  file_name: string;
  size_bytes: number;
};

type UploadStatus = "uploading" | "saved" | "error";

type UploadItem = {
  file: File;
  status: UploadStatus;
  message: string | null;
};

function isUploadedFileResponse(value: unknown): value is UploadedFileResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.file_name === "string" &&
    typeof record.size_bytes === "number"
  );
}

async function readErrorDetail(response: Response): Promise<string | null> {
  try {
    const data: unknown = await response.json();
    if (typeof data === "object" && data !== null) {
      const detail = (data as Record<string, unknown>).detail;
      if (typeof detail === "string") return detail;
    }
  } catch {
    return null;
  }
  return null;
}

async function uploadDataFile(file: File): Promise<UploadedFileResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(buildApiUrl("/feature/upload"), {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    throw new Error(
      (await readErrorDetail(response)) ?? "파일 업로드에 실패했습니다."
    );
  }
  const data: unknown = await response.json();
  if (!isUploadedFileResponse(data)) {
    throw new Error("잘못된 응답 형식입니다.");
  }
  return data;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUploadCard() {
  const inputId = useId();
  const [items, setItems] = useState<UploadItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [rejectedCount, setRejectedCount] = useState(0);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const incoming = Array.from(fileList);
    const accepted = incoming.filter((file) =>
      ACCEPTED_EXTENSIONS.some((extension) =>
        file.name.toLowerCase().endsWith(extension)
      )
    );
    setRejectedCount(incoming.length - accepted.length);
    const newFiles = accepted.filter(
      (file) =>
        !items.some(
          ({ file: existing }) =>
            existing.name === file.name && existing.size === file.size
        )
    );
    setItems((current) => [
      ...current,
      ...newFiles.map((file) => ({
        file,
        status: "uploading" as const,
        message: null,
      })),
    ]);
    newFiles.forEach((file) => void startUpload(file));
  }

  function updateItem(target: File, patch: Partial<UploadItem>) {
    setItems((current) =>
      current.map((item) =>
        item.file === target ? { ...item, ...patch } : item
      )
    );
  }

  async function startUpload(file: File) {
    try {
      const saved = await uploadDataFile(file);
      updateItem(file, {
        status: "saved",
        message: `${saved.file_name} 저장 완료`,
      });
    } catch (error) {
      updateItem(file, {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "파일 업로드에 실패했습니다.",
      });
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    addFiles(event.target.files);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(true);
  }

  function removeFile(target: File) {
    setItems((current) => current.filter(({ file }) => file !== target));
  }

  function resetFiles() {
    setItems([]);
    setRejectedCount(0);
  }

  return (
    <Card
      aria-label="파일 업로드"
      className="w-full rounded-2xl border border-border p-6 shadow-sm ring-0"
    >
      <CardHeader className="border-b border-border px-0 pb-4">
        <CardTitle className="text-xl font-bold tracking-tight">
          피처 추출
        </CardTitle>
        <CardDescription className="text-xs">
          피처를 추출할 CSV 또는 Excel 데이터 파일을 업로드하세요. 파일을 놓으면 바로
          서버에 저장됩니다.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-0">
        <label
          htmlFor={inputId}
          onDragOver={handleDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            dragging
              ? "border-foreground/60 bg-muted/60"
              : "border-border bg-background/60 hover:bg-muted/40"
          }`}
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-muted">
            <Upload className="size-6 text-foreground" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium">
            파일을 여기로 끌어다 놓거나 클릭해서 선택하세요
          </span>
          <span className="text-xs text-muted-foreground">
            CSV, Excel(.xlsx, .xls) 파일만 업로드할 수 있습니다.
          </span>
          <input
            id={inputId}
            type="file"
            accept={ACCEPTED_EXTENSIONS.join(",")}
            multiple
            onChange={handleInputChange}
            className="sr-only"
          />
        </label>

        {rejectedCount > 0 && (
          <p role="alert" className="text-xs text-destructive">
            CSV·Excel이 아닌 파일 {rejectedCount}개는 제외했습니다.
          </p>
        )}

        {items.length > 0 && (
          <ul aria-label="업로드한 파일" className="flex flex-col gap-2">
            {items.map(({ file, status, message }) => (
              <li
                key={`${file.name}-${file.size}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3"
              >
                <FileSpreadsheet
                  className="size-5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">
                    {file.name}
                  </span>
                  {message && (
                    <span
                      role={status === "error" ? "alert" : undefined}
                      className={`truncate text-xs ${
                        status === "error"
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }`}
                    >
                      {message}
                    </span>
                  )}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
                {status === "uploading" && (
                  <LoaderCircle
                    className="size-4 animate-spin text-muted-foreground"
                    aria-label="업로드 중"
                  />
                )}
                {status === "saved" && (
                  <CircleCheck
                    className="size-4 text-emerald-600"
                    aria-label="저장 완료"
                  />
                )}
                {status === "error" && (
                  <CircleAlert
                    className="size-4 text-destructive"
                    aria-label="업로드 실패"
                  />
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`${file.name} 제거`}
                  onClick={() => removeFile(file)}
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={resetFiles}
            disabled={items.length === 0}
          >
            목록 초기화
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
