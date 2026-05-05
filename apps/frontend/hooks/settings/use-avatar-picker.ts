import { useQueryClient } from "@tanstack/react-query";
import { AVATAR_TONES } from "@/constants/settings/settings.constants";
import { useMe } from "@/hooks/shell/use-me";
import { meKeys } from "@/lib/api/me/me.keys";
import type { AvatarTone, CurrentUser } from "@/types/people";

/** The colour isn't stored by the API yet, so a pick lasts until the next reload. */
export function useAvatarPicker() {
  const me = useMe().data;
  const queryClient = useQueryClient();

  return {
    initials: me?.initials ?? "",
    tone: me?.tone ?? "brand",
    tones: AVATAR_TONES,
    onToneChange: (tone: AvatarTone) =>
      queryClient.setQueryData<CurrentUser>(meKeys.detail(), (current) => current && { ...current, tone }),
  };
}
