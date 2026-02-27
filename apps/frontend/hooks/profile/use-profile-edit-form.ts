import { type ChangeEvent, type FormEvent, useState } from "react";
import { useUpdateMe } from "@/hooks/shell/use-update-me";
import type { CurrentUser } from "@/types/people";

export function useProfileEditForm(me: CurrentUser, onSaved: () => void) {
  const updateMe = useUpdateMe();
  const [name, setName] = useState(me.name);
  const [city, setCity] = useState(me.city);
  const [bio, setBio] = useState(me.bio);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateMe.mutate({ name: name.trim(), city: city.trim(), bio: bio.trim() }, { onSuccess: onSaved });
  }

  return {
    name,
    city,
    bio,
    saveDisabled: name.trim() === "" || updateMe.isPending,
    saveLabel: updateMe.isPending ? "Saving…" : "Save profile",
    onNameChange: (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value),
    onCityChange: (event: ChangeEvent<HTMLInputElement>) => setCity(event.target.value),
    onBioChange: (event: ChangeEvent<HTMLTextAreaElement>) => setBio(event.target.value),
    onSubmit: submit,
  };
}
