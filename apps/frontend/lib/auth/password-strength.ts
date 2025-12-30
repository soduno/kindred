import {
  PASSWORD_BAR_COUNT,
  PASSWORD_GOOD_LENGTH,
  PASSWORD_HINT,
  PASSWORD_LONG_LENGTH,
  PASSWORD_STRENGTH_LABELS,
  PASSWORD_STRONG_SCORE,
} from "@/constants/auth/auth.constants";
import type { PasswordStrength, StrengthBar } from "@/types/auth";

function passwordScore(password: string): number {
  let score = 0;

  if (password.length >= PASSWORD_GOOD_LENGTH) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= PASSWORD_LONG_LENGTH) score += 1;

  return score;
}

function strengthBars(score: number): StrengthBar[] {
  const filled: StrengthBar = score >= PASSWORD_STRONG_SCORE ? "strong" : "weak";
  return Array.from({ length: PASSWORD_BAR_COUNT }, (_, index) => (index < score ? filled : "empty"));
}

export function passwordStrength(password: string): PasswordStrength {
  const score = passwordScore(password);
  const message = password ? (PASSWORD_STRENGTH_LABELS[score] ?? "") : PASSWORD_HINT;

  return { score, message, bars: strengthBars(score) };
}
