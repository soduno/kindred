import { type ChangeEvent, type FormEvent, useState } from "react";
import type { IconName } from "@/components/ui/icon.constants";
import { COMPOSER_TEMPLATES, DISCUSSION_TITLE_MIN } from "@/constants/discussions/discussions.constants";
import { useCreateThread } from "@/hooks/discussions/use-create-thread";
import { useGroup } from "@/hooks/discussions/use-group";
import { useMe } from "@/hooks/shell/use-me";

export function useGroupComposer(groupId: string) {
  const communityId = useGroup(groupId).data?.communityId ?? "";
  const createThread = useCreateThread(communityId);
  const me = useMe().data;
  const [title, setTitle] = useState("");
  const [draft, setDraft] = useState("");
  const body = draft.trim();
  const heading = title.trim();

  function insert(text: string) {
    setDraft((current) => (current ? `${current} ${text}` : text));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body || heading.length < DISCUSSION_TITLE_MIN) return;
    createThread.mutate(
      { title: heading, body },
      {
        onSuccess: () => {
          setTitle("");
          setDraft("");
        },
      },
    );
  }

  // Each tool inserts a template into the text.
  const tools: { id: string; label: string; icon: IconName; onSelect: () => void }[] = [
    { id: "poll", label: "Poll", icon: "chart", onSelect: () => insert(COMPOSER_TEMPLATES.poll) },
    { id: "event", label: "Event", icon: "map-pin", onSelect: () => insert(COMPOSER_TEMPLATES.event) },
    { id: "mention", label: "Mention", icon: "at", onSelect: () => insert(COMPOSER_TEMPLATES.mention) },
  ];

  return {
    initials: me?.initials ?? "",
    tone: me?.tone,
    title,
    draft,
    tools,
    submitDisabled: body === "" || heading.length < DISCUSSION_TITLE_MIN || createThread.isPending,
    submitLabel: createThread.isPending ? "Posting…" : "Post",
    onTitleChange: (event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value),
    onDraftChange: (event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value),
    onSubmit: submit,
  };
}
