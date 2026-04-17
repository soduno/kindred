import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { useApi } from "@/hooks/api/use-api";
import { markStoryViewed } from "@/lib/api/stories/stories.api";

/** Counts a story as seen once it's on screen; the server ignores repeats and the author's own views. */
export function useMarkStoryViewed(storyId: string | null) {
  const client = useApi();
  const { mutate } = useMutation({ mutationFn: (id: string) => markStoryViewed(client, id) });

  useEffect(() => {
    if (storyId) mutate(storyId);
  }, [storyId, mutate]);
}
