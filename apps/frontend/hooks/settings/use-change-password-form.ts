import type { ChangePasswordInput } from "@some/contracts";
import { useMutation } from "@tanstack/react-query";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { PASSWORD_MIN_SCORE } from "@/constants/auth/auth.constants";
import { useApi } from "@/hooks/api/use-api";
import { changePassword } from "@/lib/api/auth/auth.api";
import { authErrorMessage } from "@/lib/auth/auth-error-message";
import { passwordMatchHint } from "@/lib/auth/password-match-hint";
import { passwordStrength } from "@/lib/auth/password-strength";

type InputChange = ChangeEvent<HTMLInputElement>;

export function useChangePasswordForm(onDone: () => void) {
  const client = useApi();
  const change = useMutation({ mutationFn: (body: ChangePasswordInput) => changePassword(client, body) });
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeated, setRepeated] = useState("");

  const strength = passwordStrength(next);
  const matchHint = passwordMatchHint(next, repeated);
  const canSubmit = current !== "" && strength.score >= PASSWORD_MIN_SCORE && repeated === next;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canSubmit) change.mutate({ currentPassword: current, newPassword: next }, { onSuccess: onDone });
  }

  return {
    current,
    next,
    repeated,
    strength,
    matchHint,
    error: change.isError ? authErrorMessage(change.error) : null,
    submitDisabled: !canSubmit || change.isPending,
    submitLabel: change.isPending ? "Saving…" : "Change password",
    onCurrentChange: (event: InputChange) => setCurrent(event.target.value),
    onNextChange: (event: InputChange) => setNext(event.target.value),
    onRepeatedChange: (event: InputChange) => setRepeated(event.target.value),
    onSubmit: submit,
  };
}
