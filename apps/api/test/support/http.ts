export interface JsonResponse<T = unknown> {
  status: number;
  body: T;
  cookie: string | null;
}

interface RequestOptions {
  body?: unknown;
  cookie?: string;
  token?: string;
  userAgent?: string;
}

export async function request<T = unknown>(
  method: string,
  url: string,
  { body, cookie, token, userAgent }: RequestOptions = {},
): Promise<JsonResponse<T>> {
  const headers: Record<string, string> = {};
  if (body) headers["content-type"] = "application/json";
  if (cookie) headers.cookie = cookie;
  if (token) headers.authorization = `Bearer ${token}`;
  if (userAgent) headers["user-agent"] = userAgent;

  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  const setCookie = res.headers.get("set-cookie");

  return {
    status: res.status,
    body: (text ? JSON.parse(text) : null) as T,
    cookie: setCookie?.split(";")[0] ?? null,
  };
}

export function post<T = unknown>(url: string, body?: unknown, cookie?: string): Promise<JsonResponse<T>> {
  return request<T>("POST", url, { body, cookie });
}
