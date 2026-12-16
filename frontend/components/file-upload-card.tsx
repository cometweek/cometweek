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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { buildApiUrl } from "@/lib/api";

const ACCEPTED_EXTENSIONS = [".csv", ".xlsx", ".xls"];

/** Preview of the first rows (backend FilePreview). */
type FilePreview = {
  row_count: number;
  column_count: number;
  columns: string[];
  rows: string[][];
};

/** Response of POST /feature/upload (backend UploadedFileResponse). */
type UploadedFileResponse = {
  file_name: string;
  size_bytes: number;
  preview: FilePreview;
};

type UploadStatus = "pending" | "uploading" | "saved" | "error";

type UploadItem = {
  file: File;
  status: UploadStatus;
  message: string | null;
  result: UploadedFileResponse | null;
};

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function isFilePreview(value: unknown): value is FilePreview {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.row_count === "number" &&
    typeof record.column_count === "number" &&
    isStringArray(record.columns) &&
    Array.isArray(record.rows) &&
    record.rows.every(isStringArray)
  );
}

function isUploadedFileResponse(value: unknown): value is UploadedFileResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.file_name === "string" &&
    typeof record.size_bytes === "number" &&
    isFilePreview(record.preview)
  );
}

function isExcelFile(fileName: string): boolean {
  const lowerName = fileName.toLowerCase();
  return lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls");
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
        status: "pending" as const,
        message: "업로드 대기",
        result: null,
      })),
    ]);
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
        result: saved,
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

  const uploadTargets = items.filter(
    ({ status }) => status === "pending" || status === "error"
  );
  const uploading = items.some(({ status }) => status === "uploading");
  const uploadedResults = items.flatMap(({ result }) =>
    result ? [result] : []
  );

  function uploadFiles() {
    uploadTargets.forEach(({ file }) => {
      updateItem(file, { status: "uploading", message: "업로드 중" });
      void startUpload(file);
    });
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
          피처를 추출할 CSV 또는 Excel 데이터 파일을 고른 뒤 업로드를 누르세요. 서버에
          저장되고 미리보기가 나옵니다.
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
            onClick={uploadFiles}
            disabled={uploadTargets.length === 0 || uploading}
          >
            {uploading ? "업로드 중..." : "업로드"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={resetFiles}
            disabled={items.length === 0 || uploading}
          >
            목록 초기화
          </Button>
        </div>

        {uploadedResults.length > 0 && (
          <section
            aria-label="업로드 결과"
            className="flex flex-col gap-4 rounded-xl border border-border p-4"
          >
            <h3 className="text-base font-bold">업로드 결과</h3>
            {uploadedResults.map(({ file_name, preview }) => (
              <div key={file_name} className="flex flex-col gap-2">
                <p className="text-sm font-medium">
                  {file_name}
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    · {preview.row_count}행 · {preview.column_count}열
                  </span>
                </p>
                <div className="max-h-[440px] overflow-auto rounded-lg border border-border">
                  <Table>
                    <TableHeader className="bg-muted">
                      <TableRow>
                        {preview.columns.map((column, columnIndex) => (
                          <TableHead key={columnIndex} className="font-semibold">
                            {column}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {preview.rows.map((row, rowIndex) => (
                        <TableRow key={rowIndex}>
                          {row.map((value, columnIndex) => (
                            <TableCell key={columnIndex}>{value}</TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <p className="text-xs text-muted-foreground">
                  {preview.row_count > preview.rows.length
                    ? `앞 ${preview.rows.length}행만 보여줍니다.`
                    : `전체 ${preview.row_count}행을 보여줍니다.`}
                  {isExcelFile(file_name) && " 엑셀은 첫 번째 시트를 읽습니다."}
                </p>
              </div>
            ))}
          </section>
        )}
      </CardContent>
    </Card>
  );
}
