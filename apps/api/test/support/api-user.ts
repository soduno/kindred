import type { Session } from "@some/contracts";
import { type JsonResponse, post, request } from "./http.js";
import { mailedToken } from "./mailbox.js";
import { newUser } from "./test-app.js";

/** A signed-up user and a shortcut for authenticated requests as them. */
export interface ApiUser {
  id: string;
  handle: string;
  token: string;
  call: <T = unknown>(method: string, path: string, body?: unknown) => ReturnType<typeof request<T>>;
}

/** Signs up and opens the activation link like a person would; the response carries the session and its cookie. */
export async function registerAndActivate(
  baseUrl: string,
  user = newUser(),
  userAgent?: string,
): Promise<JsonResponse<Session>> {
  await post(`${baseUrl}/auth/register`, user);
  const token = await mailedToken(user.email, "/activate");
  return request<Session>("POST", `${baseUrl}/auth/activate`, { body: { token }, userAgent });
}

export async function signUp(baseUrl: string): Promise<ApiUser> {
  const res = await registerAndActivate(baseUrl);
  const token = res.body.accessToken;
  return {
    id: res.body.user.id,
    handle: res.body.user.handle,
    token,
    call: (method, path, body) => request(method, `${baseUrl}${path}`, { token, body }),
  };
}
