import type { DemoLoginInput } from "@some/contracts";
import { useMutation } from "@tanstack/react-query";
import { sessionStore } from "@/config/api-client";
import { useApi } from "@/hooks/api/use-api";
import { demoLogin } from "@/lib/api/auth/auth.api";

export function useDemoLogin() {
  const client = useApi();
  return useMutation({
    mutationFn: (body: DemoLoginInput) => demoLogin(client, body),
    onSuccess: sessionStore.set,
  });
}
