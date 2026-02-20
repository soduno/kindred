import { useGroupActivity } from "@/hooks/feed/use-group-activity";
import { useSetFollowing } from "@/hooks/feed/use-set-following";
import { useStoryPreviews } from "@/hooks/feed/use-story-previews";
import { useSuggestions } from "@/hooks/feed/use-suggestions";
import { groupHref } from "@/lib/discussions/group-view";
import { handleHref } from "@/lib/profiles/handle-href";
import { storyHref } from "@/lib/stories/story-routes";

export function useDiscoverAside() {
  const stories = useStoryPreviews();
  const suggestions = useSuggestions();
  const groups = useGroupActivity();
  const setFollowing = useSetFollowing();

  return {
    loading: stories.isPending || suggestions.isPending || groups.isPending,
    stories: (stories.data ?? []).map((story) => ({ ...story, href: storyHref(story.id) })),
    suggestions: (suggestions.data ?? []).map((person) => ({
      ...person,
      mutualLabel: person.mutualCount === 1 ? "1 mutual friend" : `${person.mutualCount} mutual friends`,
      followLabel: person.following ? "Following" : "Follow",
      href: handleHref(person.handle),
    })),
    groups: (groups.data ?? []).map((group) => ({ ...group, href: groupHref(group.id) })),
    onToggleFollow: (userId: string, following: boolean) => setFollowing.mutate({ userId, following: !following }),
  };
}
