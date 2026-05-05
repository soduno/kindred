import { type ChangeEvent, type FormEvent, useState } from "react";
import { FEED_SWITCHES } from "@/constants/settings/settings.constants";
import { useSettings } from "@/hooks/settings/use-settings";
import { useUpdateSettings } from "@/hooks/settings/use-update-settings";
import type { FeedSettings } from "@/types/settings";

export function useFeedPreferences() {
  const settings = useSettings().data;
  const update = useUpdateSettings();
  const [newWord, setNewWord] = useState("");
  const feed = settings?.feed;
  const mutedWords = settings?.mutedWords ?? [];
  const word = newWord.trim().toLowerCase();

  function addWord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!word || mutedWords.includes(word)) return;
    update.mutate({ mutedWords: [...mutedWords, word] });
    setNewWord("");
  }

  return {
    switches: FEED_SWITCHES.map((item) => ({ ...item, checked: feed?.[item.key] ?? false })),
    mutedWords,
    newWord,
    addDisabled: word === "" || mutedWords.includes(word),
    onSwitchChange: (key: keyof FeedSettings, checked: boolean) => {
      if (feed) update.mutate({ feed: { ...feed, [key]: checked } });
    },
    onRemoveWord: (removed: string) => update.mutate({ mutedWords: mutedWords.filter((item) => item !== removed) }),
    onNewWordChange: (event: ChangeEvent<HTMLInputElement>) => setNewWord(event.target.value),
    onAddWord: addWord,
  };
}
