import { useAccount } from "@/hooks/settings/use-account";
import type { AccountDetails } from "@/types/settings";

export function useAccountSettings() {
  const account = useAccount().data;
  const details: AccountDetails | undefined = account && {
    name: account.displayName,
    handle: account.handle,
    email: account.email ?? "",
    bio: account.bio,
  };
  return { account: details };
}
