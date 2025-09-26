/** WebSocket close codes shared by the gateway and the client. 4000–4999 are app-defined. */
export const WS_CLOSE = {
  unauthorized: 4401,
} as const;

/** The most post channels one socket may watch at once. */
export const MAX_POST_SUBSCRIPTIONS = 200;
