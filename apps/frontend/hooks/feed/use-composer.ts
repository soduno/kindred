import { type ChangeEvent, type FormEvent, useState } from "react";
import { useCreatePost } from "@/hooks/feed/use-create-post";
import { useMe } from "@/hooks/shell/use-me";

export function useComposer() {
  const createPost = useCreatePost();
  const me = useMe();
  const [draft, setDraft] = useState("");
  const body = draft.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body) return;
    createPost.mutate(body, { onSuccess: () => setDraft("") });
  }

  return {
    draft,
    initials: me.data?.initials ?? "",
    submitDisabled: body === "" || createPost.isPending,
    submitLabel: createPost.isPending ? "Posting…" : "Post",
    onDraftChange: (event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value),
    onSubmit: submit,
  };
}
