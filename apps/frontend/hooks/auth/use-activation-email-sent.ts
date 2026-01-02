import { LOGIN_PATH, RESEND_COOLDOWN_SECONDS } from "@/constants/auth/auth.constants";
import { useCountdown } from "@/hooks/auth/use-countdown";
import { useRequestActivation } from "@/hooks/auth/use-request-activation";

export function useActivationEmailSent(email: string) {
  const requestActivation = useRequestActivation();
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const coolingDown = cooldown.secondsLeft > 0;

  function resend() {
    requestActivation.mutate({ email }, { onSuccess: cooldown.restart });
  }

  return {
    email,
    loginHref: LOGIN_PATH,
    resendDisabled: coolingDown || requestActivation.isPending,
    resendLabel: coolingDown ? `Resend in ${cooldown.secondsLeft}s` : "Resend email",
    onResend: resend,
  };
}
