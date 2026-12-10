const DEFAULT_API_BASE_URL = "http://127.0.0.1:8080";

/** Return the normalized FastAPI backend base URL from NEXT_PUBLIC_API_URL or local default. */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const baseUrl = configured || DEFAULT_API_BASE_URL;
  return baseUrl.replace(/\/+$/, "");
}

/** Build an absolute backend API endpoint URL for a given path. */
export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}
