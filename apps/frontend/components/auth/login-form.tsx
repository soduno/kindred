"use client";

import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { DemoLoginButtons } from "@/components/auth/demo-login-buttons";
import { Checkbox } from "@/components/ui/checkbox";
import { FormError } from "@/components/ui/form-error";
import { PrimaryButton } from "@/components/ui/primary-button";
import { TextField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { FORGOT_PASSWORD_PATH, REGISTER_PATH } from "@/constants/auth/auth.constants";
import { useLoginForm } from "@/hooks/auth/use-login-form";
import "@/scss/components/auth/login-form.scss";

export function LoginForm() {
  const form = useLoginForm();

  return (
    <form className="login_form" onSubmit={form.onSubmit} noValidate>
      <AuthFormHeader title="Welcome back">
        New here? <TextLink href={REGISTER_PATH}>Create an account</TextLink>
      </AuthFormHeader>
      <TextField
        label="Email or username"
        name="handle"
        autoComplete="username"
        placeholder="you@example.com"
        value={form.handle}
        onChange={form.onHandleChange}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••••"
        value={form.password}
        onChange={form.onPasswordChange}
      />
      <div className="login_form_options">
        <Checkbox checked={form.rememberMe} onChange={form.onRememberMeChange}>
          Remember me
        </Checkbox>
        <TextLink href={FORGOT_PASSWORD_PATH}>Forgot password?</TextLink>
      </div>
      <FormError message={form.error} />
      {form.needsActivation && (
        <p className="login_form_activate">
          <TextLink href={form.activateHref}>Send me a new activation link</TextLink>
        </p>
      )}
      <PrimaryButton type="submit" busy={form.busy} disabled={!form.canSubmit}>
        {form.submitLabel}
      </PrimaryButton>
      <DemoLoginButtons />
    </form>
  );
}
