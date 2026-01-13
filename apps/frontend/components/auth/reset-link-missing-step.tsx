import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { PrimaryLink } from "@/components/ui/primary-link";
import "@/scss/components/auth/reset-link-missing-step.scss";

export function ResetLinkMissingStep({ href }: { href: string }) {
  return (
    <div className="reset_link_missing_step">
      <AuthStepIcon name="mail" />
      <AuthFormHeader title="This link isn't complete">
        Open the link from the email again, or ask for a new one.
      </AuthFormHeader>
      <PrimaryLink href={href}>Send a new link</PrimaryLink>
    </div>
  );
}
