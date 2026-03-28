import { type ChangeEvent, useState } from "react";
import { useInbox } from "@/hooks/messages/use-inbox";
import { formatTimeAgo } from "@/lib/format/format-time-ago";

export function useInboxPane(selectedId: string | null, onSelect: (conversationId: string) => void) {
  const inbox = useInbox();
  const [search, setSearch] = useState("");
  const [composing, setComposing] = useState(false);
  const needle = search.trim().toLowerCase();

  const rows = (inbox.data ?? [])
    .filter((row) => row.person.name.toLowerCase().includes(needle) || row.handle.includes(needle))
    .map((row) => ({
      ...row,
      time: row.lastMessageAt ? formatTimeAgo(row.lastMessageAt) : "",
      selected: row.id === selectedId,
    }));

  return {
    search,
    rows,
    loading: inbox.isPending,
    empty: inbox.isSuccess && rows.length === 0,
    emptyText: needle ? "No conversations match your search." : "No conversations yet. Start one with New message.",
    composing,
    onSearchChange: (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value),
    onOpenComposer: () => setComposing(true),
    onCloseComposer: () => setComposing(false),
    onStarted: (conversationId: string) => {
      setComposing(false);
      onSelect(conversationId);
    },
  };
}
