import { type ChangeEvent, useState } from "react";
import {
  DEFAULT_STORY_LOCATION,
  STORY_AUDIENCES,
  STORY_BACKGROUNDS,
  STORY_FONTS,
  STORY_KINDS,
  STORY_STICKERS,
  STORY_TEXT_MAX,
} from "@/constants/stories/stories.constants";
import { useMe } from "@/hooks/shell/use-me";
import { useCreateStory } from "@/hooks/stories/use-create-story";
import { formErrorMessage } from "@/lib/api/form-error-message";
import type { StoryAudience, StoryBackground, StoryDraft, StoryFont, StorySticker } from "@/types/stories";

const EMPTY_DRAFT: StoryDraft = {
  kind: "text",
  text: "",
  photo: null,
  imageUrl: null,
  background: "brand",
  font: "bold",
  stickers: [],
  audience: "followers",
};

export function useCreateStoryPage() {
  const createStory = useCreateStory();
  const me = useMe().data;
  const [draft, setDraft] = useState<StoryDraft>(EMPTY_DRAFT);

  const isPhoto = draft.kind === "photo";
  const canShare = isPhoto ? draft.photo !== null : draft.text.trim() !== "";
  const audience = STORY_AUDIENCES.find((item) => item.id === draft.audience);
  const location = me?.city || DEFAULT_STORY_LOCATION;

  function update(change: Partial<StoryDraft>) {
    setDraft((current) => ({ ...current, ...change }));
  }

  function choosePhoto([file]: File[]) {
    if (file) update({ photo: file, imageUrl: URL.createObjectURL(file) });
  }

  function toggleSticker(sticker: StorySticker) {
    const has = draft.stickers.includes(sticker);
    update({ stickers: has ? draft.stickers.filter((item) => item !== sticker) : [...draft.stickers, sticker] });
  }

  return {
    initials: me?.initials ?? "",
    draft,
    isPhoto,
    previewBackground: isPhoto ? ("panel" as StoryBackground) : draft.background,
    previewText: draft.text.trim() || (isPhoto ? "" : "Start typing…"),
    previewImage: isPhoto ? draft.imageUrl : null,
    photoLabel: draft.photo ? "Choose another photo" : "Choose a photo",
    onPhoto: choosePhoto,
    showPoll: draft.stickers.includes("poll"),
    stickerBadges: draft.stickers.includes("location") ? [location] : [],
    kinds: STORY_KINDS,
    backgrounds: STORY_BACKGROUNDS,
    fonts: STORY_FONTS,
    stickers: STORY_STICKERS.map((item) => ({ ...item, on: draft.stickers.includes(item.id) })),
    audiences: STORY_AUDIENCES,
    audienceHint: audience?.hint ?? "",
    charactersLeft: `${STORY_TEXT_MAX - draft.text.length} left`,
    error: createStory.isError ? formErrorMessage(createStory.error) : null,
    shareDisabled: !canShare || createStory.isPending,
    shareLabel: createStory.isPending ? "Sharing…" : "Share to story",
    shared: createStory.isSuccess,
    sharedText: `Shared with ${audience?.name ?? "your followers"}. It disappears in 24 hours.`,
    onKindChange: (kind: StoryDraft["kind"]) => update({ kind }),
    onTextChange: (event: ChangeEvent<HTMLTextAreaElement>) =>
      update({ text: event.target.value.slice(0, STORY_TEXT_MAX) }),
    onBackgroundChange: (background: StoryBackground) => update({ background }),
    onFontChange: (font: StoryFont) => update({ font }),
    onToggleSticker: toggleSticker,
    onAudienceChange: (audienceId: StoryAudience) => update({ audience: audienceId }),
    onShare: () => createStory.mutate({ draft, location }),
    onStartAgain: () => {
      createStory.reset();
      setDraft(EMPTY_DRAFT);
    },
  };
}
