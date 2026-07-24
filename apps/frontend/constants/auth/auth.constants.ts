import type { CountryOption, ForgotPasswordStep } from "@/types/auth";

export const HOME_PATH = "/";
export const LOGIN_PATH = "/login";
export const REGISTER_PATH = "/register";
export const FORGOT_PASSWORD_PATH = "/forgot-password";
export const ACTIVATE_PATH = "/activate";
/** Both emailed links (/activate and /reset-password) carry their token in this parameter. */
export const TOKEN_PARAM = "token";

export const HANDLE_PATTERN = /^[a-z0-9_]{3,20}$/;
export const HANDLE_RULE = "3 to 20 letters, numbers or _";

export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const PASSWORD_HINT = "Use 10+ characters with a mix of letters, numbers and symbols";
export const PASSWORD_STRENGTH_LABELS = ["Too short", "Weak", "Okay", "Good", "Strong"];
export const PASSWORD_BAR_COUNT = 4;
export const PASSWORD_MIN_SCORE = 2;
export const PASSWORD_STRONG_SCORE = 3;
export const PASSWORD_GOOD_LENGTH = 10;
export const PASSWORD_LONG_LENGTH = 16;

export const DEFAULT_COUNTRY = "DK";
export const COUNTRY_OPTIONS: CountryOption[] = [
  { value: "DK", label: "Denmark" },
  { value: "SE", label: "Sweden" },
  { value: "NO", label: "Norway" },
  { value: "DE", label: "Germany" },
  { value: "GB", label: "United Kingdom" },
  { value: "", label: "Other" },
];

export const FORGOT_PASSWORD_STEPS: ForgotPasswordStep[] = [1, 2, 3, 4];
export const FORGOT_PASSWORD_STEP_LABELS: Record<ForgotPasswordStep, string> = {
  1: "Email",
  2: "Check your email",
  3: "New password",
  4: "Done",
};
export const RESEND_COOLDOWN_SECONDS = 30;

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "That username or password isn't right.",
  handle_taken: "That username was just taken. Try another one.",
  email_taken: "There's already an account with that email.",
  wrong_password: "Your current password isn't right.",
  too_many_attempts: "Too many attempts. Wait a few minutes and try again.",
  invalid_reset_token: "This link has expired or was already used. Ask for a new one.",
  invalid_activation_token: "This activation link has expired or was already used. Get a new one below.",
  account_not_activated: "Your account isn't activated yet. Open the link we emailed you.",
  demo_account: "Demo accounts keep their username and email.",
};
export const FALLBACK_ERROR_MESSAGE = "Something went wrong. Try again.";
