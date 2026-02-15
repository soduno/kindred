"use client";

import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { InlineField } from "@/components/ui/inline-field";
import { POST_BODY_MAX } from "@/constants/feed/feed.constants";
import { useComposer } from "@/hooks/feed/use-composer";
import "@/scss/components/feed/composer.scss";

export function Composer() {
  const composer = useComposer();

  return (
    <form className="composer" onSubmit={composer.onSubmit}>
      <Avatar initials={composer.initials} />
      <InlineField
        label="Write a post"
        placeholder="What's on your mind?"
        maxLength={POST_BODY_MAX}
        value={composer.draft}
        onChange={composer.onDraftChange}
      />
      <CompactButton type="submit" tone="brand" size="lg" disabled={composer.submitDisabled}>
        {composer.submitLabel}
      </CompactButton>
    </form>
  );
}
