"use client";

import { Avatar } from "@/components/ui/avatar";
import { SwatchPicker } from "@/components/ui/swatch-picker";
import { useAvatarPicker } from "@/hooks/settings/use-avatar-picker";
import "@/scss/components/settings/avatar-picker.scss";

export function AvatarPicker() {
  const picker = useAvatarPicker();

  return (
    <div className="avatar_picker">
      <Avatar initials={picker.initials} tone={picker.tone} size="xl" ring="brand" />
      <SwatchPicker
        legend="Profile colour"
        swatches={picker.tones}
        selected={picker.tone}
        onSelect={picker.onToneChange}
      />
    </div>
  );
}
