"use client";

import { StoryCanvas } from "@/components/stories/story-canvas";
import { StorySideCard } from "@/components/stories/story-side-card";
import { Avatar } from "@/components/ui/avatar";
import { BrandMark } from "@/components/ui/brand-mark";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { IconLink } from "@/components/ui/icon-link";
import { InlineField } from "@/components/ui/inline-field";
import { PersonLink } from "@/components/ui/person-link";
import { useStoryViewer } from "@/hooks/stories/use-story-viewer";
import "@/scss/components/stories/story-viewer.scss";

export function StoryViewer({ userId }: { userId: string | null }) {
  const viewer = useStoryViewer(userId);

  return (
    <div className="story_viewer">
      <div className="story_viewer_brand">
        <BrandMark />
        <span className="story_viewer_section">Stories</span>
      </div>
      <span className="story_viewer_close">
        <IconLink href="/" icon="close" label="Close stories" tone="floating" />
      </span>
      {viewer.loading && <p className="story_viewer_loading">Loading stories…</p>}
      {viewer.empty && <p className="story_viewer_loading">No stories right now. Check back later.</p>}
      {viewer.user && viewer.frame && (
        <div className="story_viewer_stage">
          {viewer.previousUser && <StorySideCard card={viewer.previousUser} onOpen={viewer.onOpenUser} />}
          <IconButton icon="chevron-left" aria-label="Previous" size="lg" onClick={viewer.onPrevious} />
          <article className="story_viewer_story" aria-label={viewer.label}>
            <div className="story_viewer_bars">
              {viewer.bars.map((bar) => (
                <span key={bar.id} className="story_viewer_bar">
                  <span
                    className="story_viewer_bar_fill"
                    data-state={bar.state}
                    data-paused={viewer.paused}
                    onAnimationEnd={bar.state === "current" ? viewer.onNext : undefined}
                  />
                </span>
              ))}
            </div>
            <header className="story_viewer_head">
              <Avatar initials={viewer.user.initials} tone={viewer.user.tone} size="xs" ring="brand" />
              <p className="story_viewer_who">
                <strong>
                  <PersonLink href={viewer.userHref}>{viewer.user.name}</PersonLink>
                </strong>{" "}
                <span className="story_viewer_time">{viewer.timeAgo}</span>
              </p>
              <button
                type="button"
                className="story_viewer_icon"
                aria-label={viewer.pauseLabel}
                onClick={viewer.onTogglePause}
              >
                <Icon name={viewer.pauseIcon} size="sm" />
              </button>
            </header>
            <div className="story_viewer_body">
              <StoryCanvas
                kind={viewer.frame.kind}
                background={viewer.frame.background}
                font={viewer.frame.font}
                text={viewer.frame.text}
                imageUrl={viewer.frame.imageUrl}
                pollOptions={viewer.pollOptions}
                stickerBadges={viewer.frame.badges}
                onVote={viewer.onVote}
              />
              <button
                type="button"
                className="story_viewer_zone"
                data-side="left"
                aria-label="Previous story"
                onClick={viewer.onPrevious}
              />
              <button
                type="button"
                className="story_viewer_zone"
                data-side="right"
                aria-label="Next story"
                onClick={viewer.onNext}
              />
            </div>
            {viewer.toast && (
              <p className="story_viewer_toast" role="status">
                {viewer.toast}
              </p>
            )}
            <footer className="story_viewer_foot">
              <div className="story_viewer_reactions">
                {viewer.reactions.map((reaction) => (
                  <button
                    key={reaction.kind}
                    type="button"
                    className="story_viewer_reaction"
                    aria-label={`React ${reaction.label}`}
                    onClick={() => viewer.onReact(reaction.kind, reaction.label)}
                  >
                    <Icon name={reaction.icon} size="md" />
                  </button>
                ))}
              </div>
              <form className="story_viewer_reply" onSubmit={viewer.onSubmitReply}>
                <InlineField
                  label={viewer.replyLabel}
                  size="sm"
                  placeholder={viewer.replyPlaceholder}
                  value={viewer.draft}
                  onChange={viewer.onDraftChange}
                />
                <IconButton type="submit" icon="send" aria-label="Send reply" tone="brand" />
              </form>
            </footer>
          </article>
          <IconButton icon="chevron-right" aria-label="Next" size="lg" onClick={viewer.onNext} />
          {viewer.nextUser && <StorySideCard card={viewer.nextUser} onOpen={viewer.onOpenUser} />}
        </div>
      )}
    </div>
  );
}
