import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { uploadMedia } from "@/lib/api/media/media.api";
import { createStory } from "@/lib/api/stories/stories.api";
import { storiesKeys } from "@/lib/api/stories/stories.keys";
import { AUDIENCE_TO_API, BACKGROUND_TO_API } from "@/lib/stories/story-codes";
import type { StoryDraft } from "@/types/stories";

/** Uploads the photo first when there is one, then shares the story. */
export function useCreateStory() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ draft, location }: { draft: StoryDraft; location: string }) => {
      const media = draft.kind === "photo" && draft.photo ? await uploadMedia(client, draft.photo) : null;
      return createStory(client, {
        body: draft.text.trim(),
        mediaId: media?.id,
        background: BACKGROUND_TO_API[draft.background],
        font: draft.font,
        audience: AUDIENCE_TO_API[draft.audience],
        location: draft.stickers.includes("location") ? location : undefined,
        poll: draft.stickers.includes("poll"),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: storiesKeys.all }),
  });
}
