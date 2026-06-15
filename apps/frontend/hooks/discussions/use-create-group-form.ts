import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { GROUP_CATEGORIES } from "@/constants/discussions/discussions.constants";
import { useCreateGroup } from "@/hooks/discussions/use-create-group";
import { ApiError } from "@/lib/api/api-error";
import { groupHref } from "@/lib/discussions/group-view";
import type { GroupCategory } from "@/types/discussions";

const CATEGORY_OPTIONS = GROUP_CATEGORIES.filter((item) => item.id !== "all").map((item) => ({
  value: item.id,
  label: item.label,
}));

function isCategory(value: string): value is GroupCategory {
  return CATEGORY_OPTIONS.some((option) => option.value === value);
}

function errorText(error: unknown): string {
  if (error instanceof ApiError && error.message === "name_taken") return "There's already a group with that name.";
  if (error instanceof ApiError && error.message === "name_needs_letters") return "Use some letters in the name.";
  return "Something went wrong. Try again.";
}

export function useCreateGroupForm() {
  const router = useRouter();
  const createGroup = useCreateGroup();
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [category, setCategory] = useState<GroupCategory>("dev");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createGroup.mutate(
      { name: name.trim(), about: about.trim(), category },
      { onSuccess: (group) => router.push(groupHref(group.id)) },
    );
  }

  return {
    name,
    about,
    category,
    categories: CATEGORY_OPTIONS,
    error: createGroup.isError ? errorText(createGroup.error) : null,
    submitDisabled: name.trim().length < 3 || createGroup.isPending,
    submitLabel: createGroup.isPending ? "Creating…" : "Create group",
    onNameChange: (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value),
    onAboutChange: (event: ChangeEvent<HTMLTextAreaElement>) => setAbout(event.target.value),
    onCategoryChange: (event: ChangeEvent<HTMLSelectElement>) => {
      if (isCategory(event.target.value)) setCategory(event.target.value);
    },
    onSubmit: submit,
  };
}
