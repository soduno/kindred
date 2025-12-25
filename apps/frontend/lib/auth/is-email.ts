import { EMAIL_PATTERN } from "@/constants/auth/auth.constants";

export function isEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}
