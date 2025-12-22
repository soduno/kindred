import { ApiError } from "@/lib/api/api-error";

const MESSAGES: Record<string, string> = {
  unknown_media: "One of the photos didn't upload. Remove it and try again.",
  file_too_large: "A photo is too large. Use one under 10 MB.",
  unsupported_media_type: "Use JPG, PNG, WebP, GIF or AVIF photos.",
  unreadable_image: "One of the photos couldn't be read. Try another one.",
  too_many_uploads: "You've uploaded a lot of photos. Wait a little and try again.",
  too_many_attempts: "Too many attempts. Wait a few minutes and try again.",
};
const FALLBACK = "Something went wrong. Try again.";
const PAYLOAD_TOO_LARGE = 413;

/** A short sentence for a failed form submit. */
export function formErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return FALLBACK;
  if (error.status === PAYLOAD_TOO_LARGE) return MESSAGES.file_too_large ?? FALLBACK;
  return MESSAGES[error.message] ?? FALLBACK;
}
