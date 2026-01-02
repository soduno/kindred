import type { ActivateAccountInput } from "@some/contracts";
import { useMutation } from "@tanstack/react-query";
import { sessionStore } from "@/config/api-client";
import { useApi } from "@/hooks/api/use-api";
import { activateAccount } from "@/lib/api/auth/auth.api";

export function useActivateAccount() {
  const client = useApi();
  return useMutation({
    mutationFn: (body: ActivateAccountInput) => activateAccount(client, body),
    onSuccess: sessionStore.set,
  });
}
