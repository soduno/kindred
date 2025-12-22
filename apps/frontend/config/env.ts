/** The API's origin; in development Caddy serves it on api.kindred.local (see infra/Caddyfile). */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://api.kindred.local";

/** Prefilled on the login page while developing, so the local test user is one click away. Never in a build. */
export const DEV_LOGIN = process.env.NODE_ENV === "development" ? { handle: "simon", password: "1234" } : null;

/** The realtime WebSocket on the same host (http → ws, https → wss). */
export const REALTIME_URL = `${API_URL.replace(/^http/, "ws")}/ws`;
