import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useSession } from "@/hooks/auth/use-session";
import { fetchInbox } from "@/lib/api/messages/messages.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import { toInboxRow } from "@/lib/messages/to-inbox-row";
import type { InboxRow } from "@/types/messages";

function byActivity(a: InboxRow, b: InboxRow): number {
  return (b.lastMessageAt ?? "").localeCompare(a.lastMessageAt ?? "");
}

/** Both folders in one list, newest activity first. */
export function useInbox<T = InboxRow[]>(select?: (rows: InboxRow[]) => T) {
  const client = useApi();
  const myId = useSession()?.user.id;

  return useQuery({
    queryKey: messagesKeys.inbox(),
    queryFn: async () => {
      const [general, requests] = await Promise.all([fetchInbox(client, "general"), fetchInbox(client, "requests")]);
      return [...general.items, ...requests.items].map((item) => toInboxRow(item, myId)).sort(byActivity);
    },
    select,
  });
}
