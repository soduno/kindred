import type { ReactionKind } from "@some/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import { reactToStory, replyToStory } from "@/lib/api/stories/stories.api";

type StoryResponse = { storyId: string; kind: ReactionKind } | { storyId: string; text: string };

/** A reaction or a reply to a story; both reach the author as a message. */
export function useSendStoryResponse() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (response: StoryResponse) => {
      if ("kind" in response) await reactToStory(client, response.storyId, response.kind);
      else await replyToStory(client, response.storyId, response.text);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: messagesKeys.all }),
  });
}
