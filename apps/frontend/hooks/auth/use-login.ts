import type { LoginInput } from "@some/contracts";
import { useMutation } from "@tanstack/react-query";
import { sessionStore } from "@/config/api-client";
import { useApi } from "@/hooks/api/use-api";
import { login } from "@/lib/api/auth/auth.api";

export function useLogin() {
  const client = useApi();
  return useMutation({
    mutationFn: (body: LoginInput) => login(client, body),
    onSuccess: sessionStore.set,
  });
}
