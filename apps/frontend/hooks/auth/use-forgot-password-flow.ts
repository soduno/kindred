import { useState } from "react";
import { FORGOT_PASSWORD_STEP_LABELS, FORGOT_PASSWORD_STEPS } from "@/constants/auth/auth.constants";
import type { ForgotPasswordStep } from "@/types/auth";

/** Steps 1 and 2; the link in the email opens /reset-password for steps 3 and 4. */
export function useForgotPasswordFlow() {
  const [step, setStep] = useState<ForgotPasswordStep>(1);
  const [email, setEmail] = useState("");

  function linkSent(sentTo: string) {
    setEmail(sentTo);
    setStep(2);
  }

  return {
    step,
    email,
    steps: FORGOT_PASSWORD_STEPS,
    stepLabel: `Step ${step} of ${FORGOT_PASSWORD_STEPS.length} · ${FORGOT_PASSWORD_STEP_LABELS[step]}`,
    onLinkSent: linkSent,
    onChangeEmail: () => setStep(1),
  };
}
