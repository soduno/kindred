import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { sessionStore } from "@/config/api-client";
import { LOGIN_PATH } from "@/constants/auth/auth.constants";
import { useApi } from "@/hooks/api/use-api";
import { logout } from "@/lib/api/auth/auth.api";

/** Signs out even when the server can't be reached: the local session and cached data go either way. */
export function useLogout() {
  const client = useApi();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => logout(client),
    onSettled: () => {
      sessionStore.set(null);
      queryClient.clear();
      router.replace(LOGIN_PATH);
    },
  });
}
