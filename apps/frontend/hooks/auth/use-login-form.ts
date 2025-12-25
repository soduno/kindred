import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { DEV_LOGIN } from "@/config/env";
import { ACTIVATE_PATH, HOME_PATH } from "@/constants/auth/auth.constants";
import { useLogin } from "@/hooks/auth/use-login";
import { useRememberedHandle } from "@/hooks/auth/use-remembered-handle";
import { ApiError } from "@/lib/api/api-error";
import { authErrorMessage } from "@/lib/auth/auth-error-message";
import { writeRememberedHandle } from "@/lib/auth/remembered-handle";

export function useLoginForm() {
  const router = useRouter();
  const login = useLogin();
  const rememberedHandle = useRememberedHandle();
  // null until the user types, so the remembered username shows without copying it into state.
  const [typedHandle, setTypedHandle] = useState<string | null>(null);
  const [password, setPassword] = useState(DEV_LOGIN?.password ?? "");
  const [rememberMe, setRememberMe] = useState(true);
  const handle = typedHandle ?? (rememberedHandle || DEV_LOGIN?.handle || "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login.mutate(
      { handle, password },
      {
        onSuccess: () => {
          writeRememberedHandle(rememberMe ? handle.trim() : null);
          router.replace(HOME_PATH);
        },
      },
    );
  }

  return {
    handle,
    password,
    rememberMe,
    busy: login.isPending,
    error: login.isError ? authErrorMessage(login.error) : null,
    needsActivation: login.error instanceof ApiError && login.error.message === "account_not_activated",
    activateHref: ACTIVATE_PATH,
    submitLabel: login.isPending ? "Logging in…" : "Log in",
    canSubmit: handle.trim() !== "" && password !== "",
    onHandleChange: (event: ChangeEvent<HTMLInputElement>) => setTypedHandle(event.target.value),
    onPasswordChange: (event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value),
    onRememberMeChange: (event: ChangeEvent<HTMLInputElement>) => setRememberMe(event.target.checked),
    onSubmit: submit,
  };
}
