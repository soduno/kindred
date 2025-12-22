export type HandleStatus = "empty" | "invalid" | "valid";

export type StrengthBar = "empty" | "weak" | "strong";

export interface PasswordStrength {
  score: number;
  message: string;
  bars: StrengthBar[];
}

export type ForgotPasswordStep = 1 | 2 | 3 | 4;

export interface CountryOption {
  value: string;
  label: string;
}
