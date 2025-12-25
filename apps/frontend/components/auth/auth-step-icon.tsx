import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import "@/scss/components/auth/auth-step-icon.scss";

export function AuthStepIcon({ name, tone = "brand" }: { name: IconName; tone?: "brand" | "success" }) {
  return (
    <span className="auth_step_icon" data-tone={tone}>
      <Icon name={name} size="lg" />
    </span>
  );
}
