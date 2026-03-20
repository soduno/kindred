import type { ConnectionCounts, ConnectionDto, ConnectionTab, Page } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

/** One page of a tab, matched on name or handle when `search` is given. */
export function fetchConnections(client: ApiClient, tab: ConnectionTab, search: string): Promise<Page<ConnectionDto>> {
  const params = new URLSearchParams({ tab });
  if (search) params.set("q", search);
  return client.call("GET", `/me/connections?${params}`);
}

export function fetchConnectionCounts(client: ApiClient): Promise<ConnectionCounts> {
  return client.call("GET", "/me/connections/counts");
}

export function answerRequest(client: ApiClient, userId: string, accept: boolean): Promise<void> {
  return accept
    ? client.call("POST", `/me/follow-requests/${userId}/accept`)
    : client.call("DELETE", `/me/follow-requests/${userId}`);
}
