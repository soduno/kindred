import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { TextLink } from "@/components/ui/text-link";
import { STORIES_PATH } from "@/constants/stories/stories.constants";
import type { StoryPreview } from "@/types/feed";
import "@/scss/components/feed/story-strip.scss";

export function StoryStrip({ stories }: { stories: (StoryPreview & { href: string })[] }) {
  return (
    <section className="story_strip" aria-labelledby="story-strip-title">
      <div className="story_strip_head">
        <h2 id="story-strip-title" className="story_strip_title">
          Stories
        </h2>
        <TextLink href={STORIES_PATH}>See all</TextLink>
      </div>
      <ul className="story_strip_list">
        {stories.map((story) => (
          <li key={story.id}>
            <Link className="story_strip_item" href={story.href}>
              <Avatar initials={story.initials} tone={story.tone} size="xl" ring={story.unseen ? "brand" : "quiet"} />
              {story.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
