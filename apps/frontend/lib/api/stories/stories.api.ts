import type { CreateStoryInput, MyStoryDto, ReactionKind, StoryDto, StoryGroupDto } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

/** Mine first, then people I follow with something unseen, then the rest. */
export function fetchStoryGroups(client: ApiClient): Promise<StoryGroupDto[]> {
  return client.call("GET", "/stories");
}

/** My active stories with how many saw and reacted to each. */
export function fetchMyStories(client: ApiClient): Promise<MyStoryDto[]> {
  return client.call("GET", "/me/stories");
}

export function createStory(client: ApiClient, body: CreateStoryInput): Promise<StoryDto> {
  return client.call("POST", "/stories", body);
}

/** Counted once per viewer; the author's own views don't count. */
export function markStoryViewed(client: ApiClient, storyId: string): Promise<void> {
  return client.call("POST", `/stories/${storyId}/view`);
}

/** One final vote each; answers with the story and its new counts. */
export function voteInPoll(client: ApiClient, storyId: string, yes: boolean): Promise<StoryDto> {
  return client.call("POST", `/stories/${storyId}/vote`, { yes });
}

/** The reaction reaches the author as a message too. */
export function reactToStory(client: ApiClient, storyId: string, kind: ReactionKind): Promise<void> {
  return client.call("PUT", `/stories/${storyId}/reaction`, { kind });
}

export function replyToStory(client: ApiClient, storyId: string, body: string): Promise<{ conversationId: string }> {
  return client.call("POST", `/stories/${storyId}/reply`, { body });
}
