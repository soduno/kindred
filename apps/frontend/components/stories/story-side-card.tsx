import { Avatar } from "@/components/ui/avatar";
import type { AvatarTone } from "@/types/people";
import type { StoryBackground } from "@/types/stories";
import "@/scss/components/stories/story-side-card.scss";

interface SideCard {
  id: string;
  name: string;
  initials: string;
  tone: AvatarTone;
  background: StoryBackground;
  timeAgo: string;
  seen: boolean;
}

export function StorySideCard({ card, onOpen }: { card: SideCard; onOpen: (userId: string) => void }) {
  return (
    <button
      type="button"
      className="story_side_card"
      data-background={card.background}
      aria-label={`Open ${card.name}'s story`}
      onClick={() => onOpen(card.id)}
    >
      <Avatar initials={card.initials} tone={card.tone} size="group" ring={card.seen ? "quiet" : "brand"} />
      <span className="story_side_card_name">{card.name}</span>
      <span className="story_side_card_time">{card.timeAgo}</span>
    </button>
  );
}
