"use client";

import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { ResendActivationForm } from "@/components/auth/resend-activation-form";
import { FormError } from "@/components/ui/form-error";
import { PrimaryButton } from "@/components/ui/primary-button";
import { useActivateAccountFlow } from "@/hooks/auth/use-activate-account-flow";
import "@/scss/components/auth/activate-account-flow.scss";

export function ActivateAccountFlow() {
  const flow = useActivateAccountFlow();

  return (
    <div className="activate_account_flow">
      {flow.canActivate && (
        <>
          <AuthStepIcon name="user-plus" />
          <AuthFormHeader title="Welcome to Kindred">
            Your email is confirmed. Activate your account and jump right in.
          </AuthFormHeader>
          <PrimaryButton busy={flow.busy} onClick={flow.onActivate}>
            {flow.submitLabel}
          </PrimaryButton>
        </>
      )}
      <FormError message={flow.error} />
      {flow.showResend && <ResendActivationForm />}
    </div>
  );
}
