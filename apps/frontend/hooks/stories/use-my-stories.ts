import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchMyStories } from "@/lib/api/stories/stories.api";
import { storiesKeys } from "@/lib/api/stories/stories.keys";
import { toMyStory } from "@/lib/stories/to-my-story";

export function useMyStories() {
  const client = useApi();
  return useQuery({
    queryKey: storiesKeys.mine(),
    queryFn: async () => (await fetchMyStories(client)).map(toMyStory),
  });
}
