import type { StoryDto, StoryGroupDto } from "@some/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { voteInPoll } from "@/lib/api/stories/stories.api";
import { storiesKeys } from "@/lib/api/stories/stories.keys";

interface Vote {
  storyId: string;
  yes: boolean;
}

function withStory(groups: StoryGroupDto[] | undefined, storyId: string, change: (story: StoryDto) => StoryDto) {
  return groups?.map((group) => ({
    ...group,
    stories: group.stories.map((story) => (story.id === storyId ? change(story) : story)),
  }));
}

/** Optimistic vote; the server's counts replace the guess. */
export function useVoteInPoll() {
  const client = useApi();
  const queryClient = useQueryClient();
  const key = storiesKeys.groups();

  return useMutation({
    mutationFn: ({ storyId, yes }: Vote) => voteInPoll(client, storyId, yes),
    onMutate: async ({ storyId, yes }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData<StoryGroupDto[]>(key);
      queryClient.setQueryData<StoryGroupDto[]>(key, (groups) =>
        withStory(groups, storyId, (story) =>
          story.poll
            ? {
                ...story,
                poll: {
                  yes: story.poll.yes + (yes ? 1 : 0),
                  no: story.poll.no + (yes ? 0 : 1),
                  myVote: yes,
                },
              }
            : story,
        ),
      );
      return { snapshot };
    },
    onError: (_error, _vote, context) => queryClient.setQueryData(key, context?.snapshot),
    onSuccess: (story) =>
      queryClient.setQueryData<StoryGroupDto[]>(key, (groups) => withStory(groups, story.id, () => story)),
  });
}
