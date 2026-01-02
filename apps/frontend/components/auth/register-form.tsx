"use client";

import { ActivationEmailSent } from "@/components/auth/activation-email-sent";
import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Checkbox } from "@/components/ui/checkbox";
import { FormError } from "@/components/ui/form-error";
import { PrimaryButton } from "@/components/ui/primary-button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { COUNTRY_OPTIONS, LOGIN_PATH } from "@/constants/auth/auth.constants";
import { PRIVACY_PATH, TERMS_PATH } from "@/constants/legal/legal.constants";
import { useRegisterForm } from "@/hooks/auth/use-register-form";
import "@/scss/components/auth/register-form.scss";

export function RegisterForm() {
  const form = useRegisterForm();

  if (form.activationSentTo) return <ActivationEmailSent email={form.activationSentTo} />;

  return (
    <form className="register_form" onSubmit={form.onSubmit} noValidate>
      <AuthFormHeader title="Create your account">
        Already have an account? <TextLink href={LOGIN_PATH}>Log in</TextLink>
      </AuthFormHeader>
      <div className="register_form_names">
        <TextField
          label="First name"
          name="firstName"
          autoComplete="given-name"
          placeholder="Simon"
          value={form.firstName}
          onChange={form.onFirstNameChange}
        />
        <TextField
          label="Last name"
          name="lastName"
          autoComplete="family-name"
          placeholder="Duun"
          value={form.lastName}
          onChange={form.onLastNameChange}
        />
      </div>
      <TextField
        label="Username"
        name="handle"
        autoComplete="username"
        placeholder="yourname"
        leadingText="@"
        hint={form.handleHint.message}
        hintTone={form.handleHint.tone}
        value={form.handle}
        onChange={form.onHandleChange}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={form.email}
        onChange={form.onEmailChange}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 10 characters"
        hint={form.strength.message}
        value={form.password}
        onChange={form.onPasswordChange}
      >
        <PasswordStrength bars={form.strength.bars} />
      </TextField>
      <SelectField
        label="Country"
        name="country"
        options={COUNTRY_OPTIONS}
        value={form.country}
        onChange={form.onCountryChange}
      />
      <p className="register_form_note">Your profile is public. You can make it private later in Settings.</p>
      <Checkbox checked={form.acceptedTerms} onChange={form.onTermsChange}>
        I agree to the{" "}
        <TextLink href={TERMS_PATH} newTab>
          Terms
        </TextLink>{" "}
        and{" "}
        <TextLink href={PRIVACY_PATH} newTab>
          Privacy Policy
        </TextLink>
        .
      </Checkbox>
      <FormError message={form.error} />
      <PrimaryButton type="submit" busy={form.busy} disabled={!form.canSubmit}>
        {form.submitLabel}
      </PrimaryButton>
    </form>
  );
}
