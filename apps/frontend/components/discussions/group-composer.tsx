"use client";

import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import { InlineField } from "@/components/ui/inline-field";
import { DISCUSSION_TITLE_MAX } from "@/constants/discussions/discussions.constants";
import { POST_BODY_MAX } from "@/constants/feed/feed.constants";
import { useGroupComposer } from "@/hooks/discussions/use-group-composer";
import "@/scss/components/discussions/group-composer.scss";

export function GroupComposer({ groupId }: { groupId: string }) {
  const composer = useGroupComposer(groupId);

  return (
    <form className="group_composer" onSubmit={composer.onSubmit}>
      <div className="group_composer_row">
        <Avatar initials={composer.initials} tone={composer.tone} size="sm" />
        <InlineField
          label="Title"
          placeholder="Give your discussion a title…"
          maxLength={DISCUSSION_TITLE_MAX}
          value={composer.title}
          onChange={composer.onTitleChange}
        />
      </div>
      <InlineField
        label="Write a post"
        placeholder="What do you want to talk about?"
        maxLength={POST_BODY_MAX}
        value={composer.draft}
        onChange={composer.onDraftChange}
      />
      <div className="group_composer_tools">
        {composer.tools.map((tool) => (
          <button key={tool.id} type="button" className="group_composer_tool" onClick={tool.onSelect}>
            <Icon name={tool.icon} size="sm" />
            {tool.label}
          </button>
        ))}
        <span className="group_composer_spacer" />
        <CompactButton type="submit" tone="brand" disabled={composer.submitDisabled}>
          {composer.submitLabel}
        </CompactButton>
      </div>
    </form>
  );
}
