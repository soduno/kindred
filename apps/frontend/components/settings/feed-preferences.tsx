"use client";

import { SettingsPanel } from "@/components/settings/settings-panel";
import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import { InlineField } from "@/components/ui/inline-field";
import { Switch } from "@/components/ui/switch";
import { MUTED_WORD_MAX } from "@/constants/settings/settings.constants";
import { useFeedPreferences } from "@/hooks/settings/use-feed-preferences";
import "@/scss/components/settings/feed-preferences.scss";

export function FeedPreferences() {
  const feed = useFeedPreferences();

  return (
    <SettingsPanel title="Feed">
      {feed.switches.map((item) => (
        <Switch
          key={item.key}
          label={item.label}
          hint={item.hint}
          checked={item.checked}
          onChange={(checked) => feed.onSwitchChange(item.key, checked)}
        />
      ))}
      <div className="feed_preferences_muted">
        <p className="feed_preferences_label">Muted words</p>
        <ul className="feed_preferences_words">
          {feed.mutedWords.map((word) => (
            <li key={word}>
              <button
                type="button"
                className="feed_preferences_word"
                aria-label={`Unmute ${word}`}
                onClick={() => feed.onRemoveWord(word)}
              >
                {word}
                <Icon name="close" size="xs" />
              </button>
            </li>
          ))}
        </ul>
        <form className="feed_preferences_add" onSubmit={feed.onAddWord}>
          <InlineField
            label="Word to mute"
            size="sm"
            placeholder="Add a word"
            maxLength={MUTED_WORD_MAX}
            value={feed.newWord}
            onChange={feed.onNewWordChange}
          />
          <CompactButton type="submit" disabled={feed.addDisabled}>
            Add word
          </CompactButton>
        </form>
      </div>
    </SettingsPanel>
  );
}
