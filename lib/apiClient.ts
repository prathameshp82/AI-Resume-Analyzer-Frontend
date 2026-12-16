/**
 * Browser-side API client for the Next.js proxy routes (/api/backend/*).
 *
 * - Always sends cookies (JWT lives in httpOnly cookies).
 * - Converts error responses into a readable `ApiError` message.
 * - On 401 (session could not be refreshed) redirects to the login page,
 *   remembering where the user was so they come back after signing in.
 */

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function extractMessage(data: unknown, fallback: string): string {
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["error", "detail", "message"]) {
      if (typeof obj[key] === "string" && obj[key]) return obj[key] as string;
    }
  }
  return fallback;
}

let redirecting = false;

function redirectToLogin() {
  if (typeof window === "undefined" || redirecting) return;
  redirecting = true;
  const next = window.location.pathname + window.location.search;
  window.location.href = `/login?expired=1&next=${encodeURIComponent(next)}`;
}

interface ApiOptions {
  method?: "GET" | "POST";
  /** JSON body (object) or FormData for file uploads. */
  body?: unknown;
  /** Error message used when the server does not return one. */
  fallbackError?: string;
  signal?: AbortSignal;
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = options.body ? "POST" : "GET", body, fallbackError = "Something went wrong. Please try again.", signal } = options;

  const init: RequestInit = { method, credentials: "include", cache: "no-store", signal };
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(path, init);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Network error — please check your internet connection.", 0);
  }

  const data = await readJson(res);

  if (!res.ok) {
    if (res.status === 401) {
      redirectToLogin();
      throw new ApiError("Your session has expired. Please sign in again.", 401);
    }
    throw new ApiError(extractMessage(data, fallbackError), res.status);
  }

  return data as T;
}

/** Convenience wrapper returning a user-friendly message for any thrown value. */
export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again.") {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
