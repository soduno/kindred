import { HANDLE_PATTERN } from "@/constants/auth/auth.constants";
import type { HandleStatus } from "@/types/auth";

/** Only the format is checked here; a taken handle comes back from sign-up as "handle_taken". */
export function handleStatus(handle: string): HandleStatus {
  if (!handle) return "empty";
  return HANDLE_PATTERN.test(handle) ? "valid" : "invalid";
}
