import type {
  CommunityDto,
  CreateCommunityInput,
  CreateDiscussionInput,
  DiscussionDto,
  DiscussionTab,
  FeedItem,
  Page,
} from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

/** Every community, with whether I've joined and how many discussions are new to me. */
export function fetchCommunities(client: ApiClient): Promise<CommunityDto[]> {
  return client.call("GET", "/communities");
}

/** The communities I've joined, with how many discussions are new since I last looked. */
export function fetchMyCommunities(client: ApiClient): Promise<CommunityDto[]> {
  return client.call("GET", "/communities/mine");
}

export function createCommunity(client: ApiClient, body: CreateCommunityInput): Promise<CommunityDto> {
  return client.call("POST", "/communities", body);
}

export function setMembership(client: ApiClient, communityId: string, member: boolean): Promise<void> {
  return client.call(member ? "PUT" : "DELETE", `/communities/${communityId}/membership`);
}

/** Everything new in my communities counts as seen from now. */
export function markCommunitiesRead(client: ApiClient): Promise<void> {
  return client.call("POST", "/communities/mine/read");
}

/** Joined is the newest from my communities; trending and new can be narrowed to one community. */
export function fetchDiscussions(
  client: ApiClient,
  tab: DiscussionTab,
  communityId: string | null,
): Promise<Page<DiscussionDto>> {
  const params = new URLSearchParams({ tab });
  if (communityId) params.set("community", communityId);
  return client.call("GET", `/discussions?${params}`);
}

export function startDiscussion(client: ApiClient, body: CreateDiscussionInput): Promise<FeedItem> {
  return client.call("POST", "/discussions", body);
}
