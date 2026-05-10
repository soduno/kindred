import { useState } from "react";
import { EXPORT_FILE_NAME } from "@/constants/settings/settings.constants";
import { useAccount } from "@/hooks/settings/use-account";
import { useEndSession } from "@/hooks/settings/use-end-session";
import { useSessions } from "@/hooks/settings/use-sessions";
import { useSettings } from "@/hooks/settings/use-settings";
import { useMe } from "@/hooks/shell/use-me";
import { downloadJson } from "@/lib/dom/download-json";
import { formatTimeAgo } from "@/lib/format/format-time-ago";

function passwordChangedText(changedAt: string | null | undefined): string {
  if (!changedAt) return "Never changed";
  return `Last changed ${formatTimeAgo(changedAt)} ago`;
}

export function useSecuritySettings() {
  const account = useAccount().data;
  const settings = useSettings().data;
  const sessions = useSessions().data ?? [];
  const me = useMe().data;
  const endSession = useEndSession();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);

  function passwordDone() {
    setPasswordOpen(false);
    setPasswordChanged(true);
  }

  return {
    passwordChangedAgo: passwordChanged ? "Changed just now" : passwordChangedText(account?.passwordChangedAt),
    sessions,
    passwordOpen,
    onEndSession: (sessionId: string) => endSession.mutate(sessionId),
    onOpenPassword: () => setPasswordOpen(true),
    onCloseDialog: () => setPasswordOpen(false),
    onPasswordDone: passwordDone,
    onDownload: () => downloadJson(EXPORT_FILE_NAME, { profile: me, account, settings, sessions }),
  };
}
