/** Ping interval; a socket that misses one pong is considered dead and terminated. */
export const HEARTBEAT_INTERVAL_MS = 30_000;
/** A socket counts as online this long after its last heartbeat: one missed beat plus slack. */
export const PRESENCE_TTL_MS = HEARTBEAT_INTERVAL_MS * 2 + 5_000;
/** Mounted on the same port as the HTTP API. */
export const REALTIME_PATH = "/ws";
