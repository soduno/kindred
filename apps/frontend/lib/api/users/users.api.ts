import type { SuggestionDto } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function fetchSuggestions(client: ApiClient): Promise<SuggestionDto[]> {
  return client.call("GET", "/users/suggestions");
}

/** Following a private account sends a request instead. */
export function setFollowing(client: ApiClient, userId: string, following: boolean): Promise<void> {
  return client.call(following ? "POST" : "DELETE", `/users/${userId}/follow`);
}
