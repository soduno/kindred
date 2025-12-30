import { type ChangeEvent, type FormEvent, useState } from "react";
import { DEFAULT_COUNTRY, PASSWORD_MIN_SCORE } from "@/constants/auth/auth.constants";
import { useRegister } from "@/hooks/auth/use-register";
import { authErrorMessage } from "@/lib/auth/auth-error-message";
import { handleHint } from "@/lib/auth/handle-hint";
import { handleStatus } from "@/lib/auth/handle-status";
import { isEmail } from "@/lib/auth/is-email";
import { passwordStrength } from "@/lib/auth/password-strength";

type InputChange = ChangeEvent<HTMLInputElement>;

export function useRegisterForm() {
  const register = useRegister();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const normalizedHandle = handle.trim().toLowerCase();
  const handleFormat = handleStatus(normalizedHandle);
  const strength = passwordStrength(password);
  const canSubmit =
    firstName.trim() !== "" &&
    handleFormat === "valid" &&
    isEmail(email) &&
    strength.score >= PASSWORD_MIN_SCORE &&
    acceptedTerms;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    const displayName = `${firstName.trim()} ${lastName.trim()}`.trim();
    register.mutate({
      handle: normalizedHandle,
      displayName,
      email: email.trim(),
      country: country || undefined,
      password,
    });
  }

  return {
    /** Set once the account exists: the form gives way to "check your inbox". */
    activationSentTo: register.data?.email ?? null,
    firstName,
    lastName,
    handle,
    email,
    password,
    country,
    acceptedTerms,
    handleHint: handleHint(handleFormat, normalizedHandle),
    strength,
    busy: register.isPending,
    canSubmit,
    error: register.isError ? authErrorMessage(register.error) : null,
    submitLabel: register.isPending ? "Creating account…" : "Create account",
    onFirstNameChange: (event: InputChange) => setFirstName(event.target.value),
    onLastNameChange: (event: InputChange) => setLastName(event.target.value),
    onHandleChange: (event: InputChange) => setHandle(event.target.value),
    onEmailChange: (event: InputChange) => setEmail(event.target.value),
    onPasswordChange: (event: InputChange) => setPassword(event.target.value),
    onCountryChange: (event: ChangeEvent<HTMLSelectElement>) => setCountry(event.target.value),
    onTermsChange: (event: InputChange) => setAcceptedTerms(event.target.checked),
    onSubmit: submit,
  };
}
