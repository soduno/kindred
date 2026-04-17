import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchStoryGroups } from "@/lib/api/stories/stories.api";
import { storiesKeys } from "@/lib/api/stories/stories.keys";
import { toStoryUser } from "@/lib/stories/to-story-user";

/** Everyone with an active story I may see, one entry per person, as the viewer steps through them. */
export function useStories() {
  const client = useApi();
  return useQuery({
    queryKey: storiesKeys.groups(),
    queryFn: () => fetchStoryGroups(client),
    select: (groups) => groups.map(toStoryUser),
  });
}
