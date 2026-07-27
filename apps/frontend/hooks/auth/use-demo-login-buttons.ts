import { useRouter } from "next/navigation";
import { HOME_PATH } from "@/constants/auth/auth.constants";
import { useDemoAccounts } from "@/hooks/auth/use-demo-accounts";
import { useDemoLogin } from "@/hooks/auth/use-demo-login";
import { authErrorMessage } from "@/lib/auth/auth-error-message";
import { isDemoHandle } from "@/lib/auth/is-demo-handle";

export function useDemoLoginButtons() {
  const router = useRouter();
  const { data: accounts = [] } = useDemoAccounts();
  const login = useDemoLogin();
  const pendingHandle = login.isPending ? login.variables?.handle : null;

  function logInAs(handle: string) {
    if (!isDemoHandle(handle)) return;
    login.mutate({ handle }, { onSuccess: () => router.replace(HOME_PATH) });
  }

  const buttons = accounts.map((account, index) => ({
    handle: account.handle,
    name: account.displayName,
    label: account.handle === pendingHandle ? "Logging in…" : `Demo user ${index + 1}`,
  }));

  return {
    visible: buttons.length > 0,
    buttons,
    busy: login.isPending,
    error: login.isError ? authErrorMessage(login.error) : null,
    logInAs,
  };
}
