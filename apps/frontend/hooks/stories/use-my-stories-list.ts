import { useMyStories } from "@/hooks/stories/use-my-stories";

export function useMyStoriesList() {
  const stories = useMyStories();

  return {
    stories: stories.data ?? [],
    loading: stories.isPending,
    empty: stories.isSuccess && stories.data.length === 0,
  };
}
