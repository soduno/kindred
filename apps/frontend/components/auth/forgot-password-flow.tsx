"use client";

import { CheckEmailStep } from "@/components/auth/check-email-step";
import { ForgotEmailStep } from "@/components/auth/forgot-email-step";
import { StepProgress } from "@/components/auth/step-progress";
import { useForgotPasswordFlow } from "@/hooks/auth/use-forgot-password-flow";
import "@/scss/components/auth/forgot-password-flow.scss";

export function ForgotPasswordFlow() {
  const flow = useForgotPasswordFlow();

  return (
    <div className="forgot_password_flow">
      <StepProgress steps={flow.steps} current={flow.step} label={flow.stepLabel} />
      {flow.step === 1 && <ForgotEmailStep initialEmail={flow.email} onSent={flow.onLinkSent} />}
      {flow.step === 2 && <CheckEmailStep email={flow.email} onChangeEmail={flow.onChangeEmail} />}
    </div>
  );
}
