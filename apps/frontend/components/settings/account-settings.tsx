"use client";

import { AccountForm } from "@/components/settings/account-form";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useAccountSettings } from "@/hooks/settings/use-account-settings";

/** Mounts the form once the saved account is loaded, keyed so a save resets it to the stored values. */
export function AccountSettings() {
  const { account } = useAccountSettings();

  if (!account) {
    return <SkeletonList count={4} shape="row" label="Loading account" />;
  }

  return <AccountForm key={JSON.stringify(account)} account={account} />;
}
