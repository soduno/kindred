"use client";

import { NewPasswordStep } from "@/components/auth/new-password-step";
import { PasswordUpdatedStep } from "@/components/auth/password-updated-step";
import { ResetLinkMissingStep } from "@/components/auth/reset-link-missing-step";
import { StepProgress } from "@/components/auth/step-progress";
import { useResetPasswordFlow } from "@/hooks/auth/use-reset-password-flow";
import "@/scss/components/auth/reset-password-flow.scss";

export function ResetPasswordFlow() {
  const flow = useResetPasswordFlow();

  if (!flow.hasToken) {
    return (
      <div className="reset_password_flow">
        <ResetLinkMissingStep href={flow.newLinkHref} />
      </div>
    );
  }

  return (
    <div className="reset_password_flow">
      <StepProgress steps={flow.steps} current={flow.step} label={flow.stepLabel} />
      {flow.step === 3 && <NewPasswordStep token={flow.token} onSaved={flow.onPasswordSaved} />}
      {flow.step === 4 && <PasswordUpdatedStep />}
    </div>
  );
}
