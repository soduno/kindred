import type { Session } from "@some/contracts";
import { ApiError } from "@/lib/api/api-error";
import type { SessionStore } from "@/lib/auth/session-store";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const REFRESH_PATH = "/auth/refresh";
/** Calls that work without a session; a 401 from them is the answer, not an expired token. */
const PUBLIC_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/activate",
  "/auth/activation",
  REFRESH_PATH,
  "/auth/logout",
  "/auth/password-reset",
  "/auth/password-reset/confirm",
]);
const NO_CONTENT = 204;
const UNAUTHORIZED = 401;

/**
 * Calls the API with the access token, and refreshes it once when it is missing or expired.
 * Concurrent calls share one refresh, because the server rotates the refresh token on every use.
 */
export class ApiClient {
  private refreshing: Promise<Session | null> | null = null;

  constructor(
    private readonly baseUrl: string,
    private readonly sessions: SessionStore,
  ) {}

  async call<T>(method: Method, path: string, body?: unknown): Promise<T> {
    const isPublic = PUBLIC_PATHS.has(path);
    // After a reload only the refresh cookie is left, so restore the session before the first call.
    if (!isPublic && !this.sessions.get()) await this.refresh();

    let response = await this.send(method, path, body);
    if (response.status === UNAUTHORIZED && !isPublic && (await this.refresh())) {
      response = await this.send(method, path, body);
    }
    return this.read<T>(response);
  }

  refresh(): Promise<Session | null> {
    this.refreshing ??= this.requestRefresh().finally(() => {
      this.refreshing = null;
    });
    return this.refreshing;
  }

  private async requestRefresh(): Promise<Session | null> {
    const response = await this.send("POST", REFRESH_PATH);
    const session = response.ok ? ((await response.json()) as Session) : null;
    this.sessions.set(session);
    return session;
  }

  /** JSON bodies are serialized; FormData (file uploads) goes as multipart with the browser's boundary. */
  private send(method: Method, path: string, body?: unknown): Promise<Response> {
    const headers = new Headers();
    const token = this.sessions.get()?.accessToken;
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const isForm = body instanceof FormData;
    if (body !== undefined && !isForm) headers.set("Content-Type", "application/json");

    return fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
      credentials: "include",
    });
  }

  private async read<T>(response: Response): Promise<T> {
    if (!response.ok) throw new ApiError(response.status, await errorCode(response));
    if (response.status === NO_CONTENT) return undefined as T;
    return (await response.json()) as T;
  }
}

/** Nest puts the error code ("invalid_credentials", "handle_taken", …) in `message`. */
async function errorCode(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object" && "message" in body && typeof body.message === "string") {
    return body.message;
  }
  return response.statusText;
}
