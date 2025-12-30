import type { StrengthBar } from "@/types/auth";
import "@/scss/components/auth/password-strength.scss";

export function PasswordStrength({ bars }: { bars: StrengthBar[] }) {
  return (
    <span className="password_strength" aria-hidden="true">
      {bars.map((level, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the bars are a fixed row that never reorders.
        <span key={index} className="password_strength_bar" data-level={level} />
      ))}
    </span>
  );
}
