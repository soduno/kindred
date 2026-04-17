import { CompactButton } from "@/components/ui/compact-button";
import { FileDrop } from "@/components/ui/file-drop";
import { FormError } from "@/components/ui/form-error";
import { Icon } from "@/components/ui/icon";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SwatchPicker } from "@/components/ui/swatch-picker";
import { TextArea } from "@/components/ui/text-area";
import { TextLink } from "@/components/ui/text-link";
import { STORY_TEXT_MAX } from "@/constants/stories/stories.constants";
import type { useCreateStoryPage } from "@/hooks/stories/use-create-story-page";
import "@/scss/components/stories/create-story-form.scss";

/** The composer half of the create page; its state lives in the page's hook so the preview can read it. */
export function CreateStoryForm({ form }: { form: ReturnType<typeof useCreateStoryPage> }) {
  return (
    <section className="create_story_form" aria-label="Story">
      <SegmentedControl
        label="Story type"
        segments={form.kinds}
        selected={form.draft.kind}
        onSelect={form.onKindChange}
      />
      {form.isPhoto && (
        <FileDrop label={form.photoLabel} hint="JPG, PNG or WebP" accept="image/*" onFiles={form.onPhoto} />
      )}
      <TextArea
        label="Text"
        rows={3}
        maxLength={STORY_TEXT_MAX}
        placeholder="What's happening?"
        hint={form.charactersLeft}
        value={form.draft.text}
        onChange={form.onTextChange}
      />
      {!form.isPhoto && (
        <SwatchPicker
          legend="Background"
          swatches={form.backgrounds}
          selected={form.draft.background}
          onSelect={form.onBackgroundChange}
        />
      )}
      <div className="create_story_form_group">
        <span className="create_story_form_label">Text style</span>
        <SegmentedControl
          label="Text style"
          segments={form.fonts}
          selected={form.draft.font}
          onSelect={form.onFontChange}
        />
      </div>
      <div className="create_story_form_group">
        <span className="create_story_form_label">Stickers</span>
        <div className="create_story_form_stickers">
          {form.stickers.map((sticker) => (
            <CompactButton key={sticker.id} aria-pressed={sticker.on} onClick={() => form.onToggleSticker(sticker.id)}>
              <Icon name={sticker.on ? "check" : "plus"} size="xs" />
              {sticker.label}
            </CompactButton>
          ))}
        </div>
      </div>
      <div className="create_story_form_group create_story_form_audience">
        <span className="create_story_form_label">Who can see it</span>
        <SegmentedControl
          label="Who can see it"
          segments={form.audiences}
          selected={form.draft.audience}
          onSelect={form.onAudienceChange}
        />
        <span className="create_story_form_hint">{form.audienceHint}</span>
      </div>
      <FormError message={form.error} />
      <div className="create_story_form_actions">
        <TextLink href="/">Cancel</TextLink>
        <CompactButton tone="brand" size="md" disabled={form.shareDisabled} onClick={form.onShare}>
          {form.shareLabel}
        </CompactButton>
      </div>
    </section>
  );
}
