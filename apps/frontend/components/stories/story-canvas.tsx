import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import type { PollOption } from "@/lib/stories/poll-results";
import type { StoryBackground, StoryFont, StoryKind } from "@/types/stories";
import "@/scss/components/stories/story-canvas.scss";

interface StoryCanvasProps {
  kind: StoryKind;
  background: StoryBackground;
  font: StoryFont;
  text: string;
  icon?: IconName | null;
  imageUrl?: string | null;
  pollOptions?: PollOption[];
  stickerBadges?: string[];
  size?: "full" | "preview";
  onVote?: (option: number) => void;
}

/** The content of one story frame: text, a photo with a caption, or a poll. */
export function StoryCanvas({
  kind,
  background,
  font,
  text,
  icon,
  imageUrl = null,
  pollOptions = [],
  stickerBadges = [],
  size = "full",
  onVote,
}: StoryCanvasProps) {
  return (
    <div className="story_canvas" data-background={background} data-font={font} data-kind={kind} data-size={size}>
      {imageUrl && (
        // biome-ignore lint/performance/noImgElement: local object URLs and API WebP images skip next/image by design.
        <img className="story_canvas_image" src={imageUrl} alt="" />
      )}
      {kind === "photo" && !imageUrl && (
        <span className="story_canvas_photo">
          <Icon name={icon ?? "camera"} size="hero" />
        </span>
      )}
      {text && <p className="story_canvas_text">{text}</p>}
      {pollOptions.length > 0 && (
        <div className="story_canvas_poll">
          {pollOptions.map((option, index) => (
            <button
              key={option.label}
              type="button"
              className="story_canvas_option"
              aria-pressed={option.chosen}
              disabled={!onVote}
              onClick={() => onVote?.(index)}
            >
              <span className="story_canvas_option_fill" style={{ width: `${option.percent}%` }} />
              <span className="story_canvas_option_label">{option.label}</span>
              <span className="story_canvas_option_label">{option.percentLabel}</span>
            </button>
          ))}
        </div>
      )}
      {stickerBadges.map((badge) => (
        <span key={badge} className="story_canvas_sticker">
          {badge}
        </span>
      ))}
    </div>
  );
}
