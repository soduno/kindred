import { AUTH_ERROR_MESSAGES, FALLBACK_ERROR_MESSAGE } from "@/constants/auth/auth.constants";
import { ApiError } from "@/lib/api/api-error";

export function authErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return AUTH_ERROR_MESSAGES[error.message] ?? FALLBACK_ERROR_MESSAGE;
  }
  return FALLBACK_ERROR_MESSAGE;
}
