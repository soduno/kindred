"use client";

import { SkeletonList } from "@/components/ui/skeleton-list";
import { useMyStoriesList } from "@/hooks/stories/use-my-stories-list";
import "@/scss/components/stories/my-stories-list.scss";

export function MyStoriesList() {
  const list = useMyStoriesList();

  return (
    <section className="my_stories_list" aria-labelledby="my-stories-title">
      <div className="my_stories_list_head">
        <h2 id="my-stories-title" className="my_stories_list_title">
          Your active stories
        </h2>
        <span className="my_stories_list_hint">Only you see viewers</span>
      </div>
      {list.loading && <SkeletonList count={2} shape="row" label="Loading your stories" />}
      {list.empty && <p className="my_stories_list_hint">Stories you share show up here.</p>}
      {list.stories.map((story) => (
        <div key={story.id} className="my_stories_list_row">
          <span className="my_stories_list_thumb" data-background={story.background} />
          <div>
            <p className="my_stories_list_name">{story.title}</p>
            <p className="my_stories_list_hint">{story.meta}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
