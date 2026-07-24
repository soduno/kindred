export const REFRESH_COOKIE = "rt";
/** The refresh cookie is only sent to /auth/*, never to the rest of the API. */
export const REFRESH_COOKIE_PATH = "/auth";
export const REFRESH_TOKEN_BYTES = 32;
export const RESET_TOKEN_BYTES = 32;
export const ACTIVATION_TOKEN_BYTES = 32;

/** Failed logins per IP + account before 429; a success clears the count. */
export const LOGIN_FAILURE_LIMIT = 10;
export const LOGIN_FAILURE_WINDOW_SECONDS = 15 * 60;
/** Sign-ups per IP. */
export const REGISTER_LIMIT = 10;
export const REGISTER_WINDOW_SECONDS = 60 * 60;
/** Demo logins per IP; each one stores a refresh token, so the table can't be flooded. */
export const DEMO_LOGIN_LIMIT = 30;
export const DEMO_LOGIN_WINDOW_SECONDS = 60 * 60;
/** Reset requests: per IP answers 429; per address the extra emails are silently skipped. */
export const RESET_REQUEST_IP_LIMIT = 10;
export const RESET_REQUEST_EMAIL_LIMIT = 3;
export const RESET_REQUEST_WINDOW_SECONDS = 60 * 60;
/** New activation links: per IP answers 429; per address the extra emails are silently skipped. */
export const ACTIVATION_REQUEST_IP_LIMIT = 10;
export const ACTIVATION_REQUEST_EMAIL_LIMIT = 3;
export const ACTIVATION_REQUEST_WINDOW_SECONDS = 60 * 60;

export const PRISMA_UNIQUE_VIOLATION = "P2002";
