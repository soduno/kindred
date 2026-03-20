import { type ChangeEvent, useState } from "react";
import { CONNECTION_TABS, REQUESTS_NOTE, SEARCH_DELAY_MS } from "@/constants/connections/connections.constants";
import { useAnswerRequest } from "@/hooks/connections/use-answer-request";
import { useConnectionCounts } from "@/hooks/connections/use-connection-counts";
import { useConnections } from "@/hooks/connections/use-connections";
import { useFollowContact } from "@/hooks/connections/use-follow-contact";
import { useDebouncedValue } from "@/hooks/dom/use-debounced-value";
import { connectionRows } from "@/lib/connections/connection-rows";
import { formatCompact } from "@/lib/format/format-compact";
import type { ConnectionTab } from "@/types/connections";

export function useConnectionsPage() {
  const [tab, setTab] = useState<ConnectionTab>("followers");
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), SEARCH_DELAY_MS);
  const connections = useConnections(tab, query);
  const counts = useConnectionCounts().data;
  const followContact = useFollowContact();
  const answerRequest = useAnswerRequest();

  const tabCounts: Record<ConnectionTab, string> = {
    followers: counts ? formatCompact(counts.followers) : "",
    following: counts ? formatCompact(counts.following) : "",
    requests: "",
    suggestions: "",
  };

  const tabs = CONNECTION_TABS.map((item) => ({
    id: item.id,
    label: tabCounts[item.id] ? `${item.label} · ${tabCounts[item.id]}` : item.label,
    badge: item.id === "requests" ? (counts?.requests ?? 0) : 0,
  }));

  const rows = connectionRows(connections.data ?? [], tab);

  return {
    tab,
    tabs,
    search,
    rows,
    note: tab === "requests" ? REQUESTS_NOTE : null,
    loading: connections.isPending,
    empty: connections.isSuccess && rows.length === 0,
    onTabChange: setTab,
    onSearchChange: (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value),
    onToggleFollow: (userId: string, following: boolean) => followContact.mutate({ userId, following: !following }),
    onAnswer: (userId: string, accept: boolean) => answerRequest.mutate({ userId, accept }),
  };
}
