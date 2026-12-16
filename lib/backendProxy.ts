import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_OPTIONS, backendUrl } from "@/lib/backendApi";

type BodyType = "json" | "formData" | "none";

interface ProxyOptions {
  path: string;
  method: "GET" | "POST";
  bodyType?: BodyType;
}

interface RefreshResponse {
  access?: string;
  refresh?: string;
}

/** Exchange the refresh token for a new access token (SimpleJWT /api/token/refresh/). */
async function refreshAccessToken(refreshToken: string): Promise<RefreshResponse | null> {
  try {
    const res = await fetch(backendUrl("/api/token/refresh/"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as RefreshResponse;
    return data.access ? data : null;
  } catch {
    return null;
  }
}

/** Pull a short, human readable message out of a DRF error body. */
export function upstreamErrorMessage(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  for (const key of ["error", "detail", "message"]) {
    if (typeof obj[key] === "string" && (obj[key] as string).length <= 300) return obj[key] as string;
  }
  // DRF field errors: { "job_description": ["This field may not be blank."] }
  for (const [field, value] of Object.entries(obj)) {
    if (Array.isArray(value) && typeof value[0] === "string") {
      const label = field === "non_field_errors" ? "" : `${field.replace(/_/g, " ")}: `;
      return `${label}${value[0]}`.slice(0, 300);
    }
  }
  return null;
}

async function safeJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function proxyToBackend(req: NextRequest, options: ProxyOptions) {
  let accessToken = req.cookies.get("access_token")?.value;
  const refreshToken = req.cookies.get("refresh_token")?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let body: BodyInit | undefined;
    let contentType: string | undefined;

    if (options.bodyType === "json") {
      contentType = "application/json";
      body = JSON.stringify(await req.json());
    } else if (options.bodyType === "formData") {
      body = await req.formData();
    }

    const callUpstream = (token: string | undefined) => {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (contentType) headers["Content-Type"] = contentType;
      return fetch(backendUrl(options.path), {
        method: options.method,
        headers,
        body,
        cache: "no-store",
      });
    };

    let upstreamResponse = await callUpstream(accessToken);
    let refreshed: RefreshResponse | null = null;

    // Access token expired → try once to refresh it transparently, then retry the request.
    if (upstreamResponse.status === 401 && refreshToken) {
      refreshed = await refreshAccessToken(refreshToken);
      if (refreshed?.access) {
        accessToken = refreshed.access;
        upstreamResponse = await callUpstream(accessToken);
      }
    }

    const withRefreshedCookies = (response: NextResponse) => {
      if (refreshed?.access) {
        response.cookies.set("access_token", refreshed.access, AUTH_COOKIE_OPTIONS);
        if (refreshed.refresh) response.cookies.set("refresh_token", refreshed.refresh, AUTH_COOKIE_OPTIONS);
      }
      return response;
    };

    if (!upstreamResponse.ok) {
      const data = await safeJson(upstreamResponse);

      if (upstreamResponse.status === 401) {
        const response = NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });
        // Session is no longer valid: clear cookies so middleware/UI stop treating the user as signed in.
        for (const name of ["access_token", "refresh_token", "auth_user"]) {
          response.cookies.set(name, "", { ...AUTH_COOKIE_OPTIONS, maxAge: 0 });
        }
        return response;
      }

      if (upstreamResponse.status >= 400 && upstreamResponse.status < 500) {
        const message =
          upstreamErrorMessage(data) ||
          (upstreamResponse.status === 404 ? "The requested item was not found." : "Request could not be processed.");
        return withRefreshedCookies(NextResponse.json({ error: message }, { status: upstreamResponse.status }));
      }

      console.error("Backend upstream error:", options.path, upstreamResponse.status);
      return withRefreshedCookies(
        NextResponse.json(
          { error: "The analysis service is temporarily unavailable. Please try again in a moment." },
          { status: 502 }
        )
      );
    }

    const responseType = upstreamResponse.headers.get("content-type") || "";
    if (!responseType.includes("application/json")) {
      return withRefreshedCookies(NextResponse.json({ error: "Unexpected response from upstream service." }, { status: 502 }));
    }

    const responseBody = await upstreamResponse.json();
    return withRefreshedCookies(NextResponse.json(responseBody, { status: upstreamResponse.status }));
  } catch (error) {
    console.error("Backend proxy error:", error);
    return NextResponse.json(
      { error: "Unable to reach the analysis service. Please try again." },
      { status: 502 }
    );
  }
}
