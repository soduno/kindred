"use client";

import { CreateStoryForm } from "@/components/stories/create-story-form";
import { MyStoriesList } from "@/components/stories/my-stories-list";
import { StoryPreview } from "@/components/stories/story-preview";
import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import { IconLink } from "@/components/ui/icon-link";
import { PrimaryLink } from "@/components/ui/primary-link";
import { STORIES_PATH } from "@/constants/stories/stories.constants";
import { useCreateStoryPage } from "@/hooks/stories/use-create-story-page";
import "@/scss/components/stories/create-story-page.scss";

export function CreateStoryPage() {
  const page = useCreateStoryPage();

  return (
    <main className="create_story_page">
      <div className="create_story_page_column">
        <header className="create_story_page_top">
          <IconLink href="/" icon="chevron-left" label="Back" />
          <div>
            <h1 className="create_story_page_title">Create story</h1>
            <p className="create_story_page_intro">Visible for 24 hours</p>
          </div>
        </header>
        <div className="create_story_page_body">
          <StoryPreview
            initials={page.initials}
            kind={page.draft.kind}
            background={page.previewBackground}
            font={page.draft.font}
            text={page.previewText}
            imageUrl={page.previewImage}
            showPoll={page.showPoll}
            stickerBadges={page.stickerBadges}
          />
          <div className="create_story_page_side">
            {page.shared ? (
              <section className="create_story_page_done" aria-live="polite">
                <span className="create_story_page_done_icon">
                  <Icon name="check" size="lg" />
                </span>
                <h2 className="create_story_page_done_title">Your story is live</h2>
                <p className="create_story_page_done_text">{page.sharedText}</p>
                <div className="create_story_page_done_actions">
                  <PrimaryLink href={STORIES_PATH}>View stories</PrimaryLink>
                  <CompactButton size="md" onClick={page.onStartAgain}>
                    Add another
                  </CompactButton>
                </div>
              </section>
            ) : (
              <CreateStoryForm form={page} />
            )}
            <MyStoriesList />
          </div>
        </div>
      </div>
    </main>
  );
}
