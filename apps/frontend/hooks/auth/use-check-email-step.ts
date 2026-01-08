import { RESEND_COOLDOWN_SECONDS } from "@/constants/auth/auth.constants";
import { useCountdown } from "@/hooks/auth/use-countdown";
import { useRequestPasswordReset } from "@/hooks/auth/use-request-password-reset";

export function useCheckEmailStep(email: string) {
  const requestReset = useRequestPasswordReset();
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const coolingDown = cooldown.secondsLeft > 0;

  function resend() {
    requestReset.mutate({ email }, { onSuccess: cooldown.restart });
  }

  return {
    email,
    resendDisabled: coolingDown || requestReset.isPending,
    resendLabel: coolingDown ? `Resend in ${cooldown.secondsLeft}s` : "Resend email",
    onResend: resend,
  };
}
