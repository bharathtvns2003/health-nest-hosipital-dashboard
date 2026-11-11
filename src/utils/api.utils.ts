import { API_BASE_URL, API_CONFIG, DEV_ACCESS_TOKEN } from "@/config/api";
import type { AccessProblem } from "@/config/errors.config";
import { ENDPOINTS } from "@/constants/endpoints";
import { getStoredSession, getTokens, setTokens } from "@/utils/session.utils";

/**
 * A failed request. `code` is the backend's machine-readable code when it sent
 * one (e.g. "SLOT_HAS_BOOKING"); otherwise "HTTP_<status>", "NETWORK" or "TIMEOUT".
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | null | undefined>;

type RequestOptions = {
  method?: string;
  query?: Query;
  json?: unknown;
  form?: FormData;
  /** No Authorization header (login and refresh). */
  anonymous?: boolean;
  /**
   * A 401 from this route is about something else than the caller's session (the desk's
   * consent route answers 401 for a patient's bad OTP): never refresh, resend or sign out.
   */
  ownUnauthorized?: boolean;
  timeoutMs?: number;
};

const CODE_PATTERN = /^[A-Z][A-Z_]+$/;

/** Reads the three error shapes the backend uses (contract §1). */
async function toApiError(response: Response): Promise<ApiError> {
  const fallback = `HTTP_${response.status}`;
  let body: Record<string, unknown> | null = null;
  try {
    const text = await response.text();
    body = text ? (JSON.parse(text) as Record<string, unknown>) : null;
  } catch {
    body = null;
  }
  // Token filter: { code, data: null, error: { message } }
  if (typeof body?.code === "string") {
    const detail = body.error as { message?: string } | null;
    return new ApiError(detail?.message ?? body.code, response.status, body.code);
  }
  // Envelope: { status: "error", message: CODE?, error: prose }
  const prose = typeof body?.error === "string" ? body.error : null;
  const message = typeof body?.message === "string" ? body.message : null;
  const code = message && CODE_PATTERN.test(message) ? message : fallback;
  return new ApiError(prose ?? message ?? fallback, response.status, code);
}

let refreshing: Promise<boolean> | null = null;
let onSessionExpired: (() => void) | null = null;

/** Runs once when the refresh token stops working; the app sends the user to sign in. */
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

/** Refresh tokens rotate, so concurrent 401s share one refresh call. */
function refreshTokens(): Promise<boolean> {
  refreshing ??= (async () => {
    const tokens = getTokens();
    if (!tokens) return false;
    try {
      const fresh = await send<AuthRefresh>(ENDPOINTS.auth.refresh, {
        method: "POST",
        anonymous: true,
        json: { refreshToken: tokens.refreshToken },
      });
      setTokens({ accessToken: fresh.accessToken, refreshToken: fresh.refreshToken });
      return true;
    } catch {
      return false;
    }
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

type AuthRefresh = { accessToken: string; refreshToken: string; expiresIn: number };

/** The bearer token for API calls: the fixed dev token when configured, else the signed-in one. */
export function getAccessToken(): string | null {
  return DEV_ACCESS_TOKEN || getTokens()?.accessToken || null;
}

async function fetchRaw(path: string, options: RequestOptions): Promise<Response> {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== null && value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = {};
  if (options.json !== undefined) headers["Content-Type"] = "application/json";
  const accessToken = options.anonymous ? null : getAccessToken();
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
    // A doctor at several facilities names the one they are acting at (contract §1). The
    // console's routes belong to no facility, so a stored workspace isn't sent with them.
    const facilityId = getStoredSession()?.facilityId;
    if (facilityId && !path.startsWith(ENDPOINTS.platformPrefix)) headers["X-Facility-Id"] = facilityId;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), options.timeoutMs ?? API_CONFIG.timeoutMs);
  try {
    return await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body: options.form ?? (options.json !== undefined ? JSON.stringify(options.json) : undefined),
      signal: controller.signal,
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    throw new ApiError(timedOut ? "Request timed out" : "Network error", 0, timedOut ? "TIMEOUT" : "NETWORK");
  } finally {
    window.clearTimeout(timer);
  }
}

let onAccessProblem: ((problem: AccessProblem) => void) | null = null;

/** Runs when the account itself can't use the workspace (wrong role, rejected dev token). */
export function setAccessProblemHandler(handler: (problem: AccessProblem) => void) {
  onAccessProblem = handler;
}

/** True when a 401 came from the token filter ({ code, data, error }) rather than the route's own envelope. */
async function isSessionRejection(response: Response): Promise<boolean> {
  try {
    const body = (await response.clone().json()) as Record<string, unknown>;
    return typeof body.code === "string";
  } catch {
    return true;
  }
}

/** Sends a request, refreshing the token once on 401, and returns the response. */
async function sendRaw(path: string, options: RequestOptions): Promise<Response> {
  let response = await fetchRaw(path, options);
  // 401 means "token problem" (contract §1), except a route's own 401 in the normal envelope.
  const isSessionProblem =
    response.status === 401 && (!options.ownUnauthorized || (await isSessionRejection(response)));
  if (isSessionProblem && !options.anonymous && getAccessToken()) {
    if (!DEV_ACCESS_TOKEN && (await refreshTokens())) {
      response = await fetchRaw(path, options);
    } else {
      // A fixed dev token can't be refreshed, and signing in again wouldn't replace it.
      if (DEV_ACCESS_TOKEN) onAccessProblem?.("DEV_TOKEN_REJECTED");
      else onSessionExpired?.();
      throw new ApiError("Session expired", 401, "SESSION_EXPIRED");
    }
  }
  if (!response.ok) {
    const error = await toApiError(response);
    if (error.code === "WRONG_ROLE") onAccessProblem?.("WRONG_ROLE");
    throw error;
  }
  return response;
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** sendRaw, retrying a GET after a passing failure (API_CONFIG.retry). Saves are sent once. */
async function sendWithRetry(path: string, options: RequestOptions): Promise<Response> {
  const { delaysMs, codes } = API_CONFIG.retry;
  const retryable: readonly string[] = codes;
  for (let attempt = 0; ; attempt++) {
    try {
      return await sendRaw(path, options);
    } catch (error) {
      const isGet = (options.method ?? "GET") === "GET";
      const delay = delaysMs[attempt];
      if (!isGet || delay === undefined || !(error instanceof ApiError) || !retryable.includes(error.code)) throw error;
      await wait(delay);
    }
  }
}

/** Returns the envelope's `data`, or the bare body for the few routes without one. */
async function send<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await sendWithRetry(path, options);
  const text = await response.text();
  if (!text) return undefined as T;
  const body = JSON.parse(text) as { status?: unknown; data?: unknown };
  // The envelope omits null fields, so a success with nothing to return has no `data`.
  return (body.status === "success" ? body.data : body) as T;
}

function filesForm(files: File[]): FormData {
  const form = new FormData();
  for (const file of files) form.append("files", file);
  return form;
}

// Single entry point for HTTP calls. Sagas call these; components never do.
export const apiClient = {
  get: <T>(path: string, query?: Query) => send<T>(path, { query }),
  post: <T>(path: string, body?: unknown, options?: { anonymous?: boolean; long?: boolean; ownUnauthorized?: boolean }) =>
    send<T>(path, {
      method: "POST",
      json: body,
      anonymous: options?.anonymous,
      ownUnauthorized: options?.ownUnauthorized,
      timeoutMs: options?.long ? API_CONFIG.longTimeoutMs : undefined,
    }),
  put: <T>(path: string, body: unknown) => send<T>(path, { method: "PUT", json: body }),
  patch: <T>(path: string, body?: unknown, query?: Query) =>
    send<T>(path, { method: "PATCH", json: body, query }),
  delete: <T>(path: string) => send<T>(path, { method: "DELETE" }),
  /** multipart/form-data with the files under the field name `files` (contract §1); PUT replaces an upload. */
  upload: <T>(path: string, files: File[], method: "POST" | "PUT" = "POST") =>
    send<T>(path, { method, form: filesForm(files), timeoutMs: API_CONFIG.longTimeoutMs }),
  /** A protected file or image as an object URL (for <img src> or a new tab). Revoke it when done. */
  objectUrl: async (path: string) => {
    const response = await sendWithRetry(path, { timeoutMs: API_CONFIG.longTimeoutMs });
    return URL.createObjectURL(await response.blob());
  },
};
