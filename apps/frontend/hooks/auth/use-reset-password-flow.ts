import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  FORGOT_PASSWORD_PATH,
  FORGOT_PASSWORD_STEP_LABELS,
  FORGOT_PASSWORD_STEPS,
  TOKEN_PARAM,
} from "@/constants/auth/auth.constants";
import type { ForgotPasswordStep } from "@/types/auth";

/** Steps 3 and 4 of the reset, opened from the link in the email. */
export function useResetPasswordFlow() {
  const token = useSearchParams().get(TOKEN_PARAM) ?? "";
  const [step, setStep] = useState<ForgotPasswordStep>(3);

  return {
    step,
    token,
    hasToken: token !== "",
    steps: FORGOT_PASSWORD_STEPS,
    stepLabel: `Step ${step} of ${FORGOT_PASSWORD_STEPS.length} · ${FORGOT_PASSWORD_STEP_LABELS[step]}`,
    newLinkHref: FORGOT_PASSWORD_PATH,
    onPasswordSaved: () => setStep(4),
  };
}
