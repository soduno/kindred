import { StoryCanvas } from "@/components/stories/story-canvas";
import { Avatar } from "@/components/ui/avatar";
import { POLL_OPTIONS } from "@/constants/stories/stories.constants";
import type { StoryBackground, StoryFont, StoryKind } from "@/types/stories";
import "@/scss/components/stories/story-preview.scss";

interface StoryPreviewProps {
  initials: string;
  kind: StoryKind;
  background: StoryBackground;
  font: StoryFont;
  text: string;
  imageUrl: string | null;
  showPoll: boolean;
  stickerBadges: string[];
}

const PREVIEW_POLL = POLL_OPTIONS.map((label) => ({ label, percent: 0, percentLabel: "", chosen: false }));

export function StoryPreview({
  initials,
  kind,
  background,
  font,
  text,
  imageUrl,
  showPoll,
  stickerBadges,
}: StoryPreviewProps) {
  return (
    <figure className="story_preview">
      <div className="story_preview_frame">
        <StoryCanvas
          kind={kind}
          background={background}
          font={font}
          text={text}
          imageUrl={imageUrl}
          size="preview"
          pollOptions={showPoll ? PREVIEW_POLL : []}
          stickerBadges={stickerBadges}
        />
        <div className="story_preview_head">
          <span className="story_preview_bar" />
          <span className="story_preview_who">
            <Avatar initials={initials} tone="brand" size="mini" />
            <strong>Your story</strong>
            <span className="story_preview_time">now</span>
          </span>
        </div>
        <span className="story_preview_reply">Reply…</span>
      </div>
      <figcaption className="story_preview_caption">Live preview</figcaption>
    </figure>
  );
}
