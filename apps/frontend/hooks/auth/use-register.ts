import type { RegisterInput } from "@some/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { register } from "@/lib/api/auth/auth.api";

export function useRegister() {
  const client = useApi();
  return useMutation({ mutationFn: (body: RegisterInput) => register(client, body) });
}
