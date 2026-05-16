"use client";

import { SettingsChoice } from "@/components/settings/settings-choice";
import { SettingsPanel } from "@/components/settings/settings-panel";
import { Switch } from "@/components/ui/switch";
import { usePrivacySettings } from "@/hooks/settings/use-privacy-settings";
import "@/scss/components/settings/privacy-preferences.scss";

export function PrivacyPreferences() {
  const privacy = usePrivacySettings();

  return (
    <SettingsPanel title="Privacy">
      {privacy.switches.map((item) => (
        <Switch
          key={item.key}
          label={item.label}
          hint={item.hint}
          checked={item.checked}
          onChange={(checked) => privacy.onSwitchChange(item.key, checked)}
        />
      ))}
      <SettingsChoice
        label="Who can post on my wall"
        hint="You can still require approval on your profile."
        segments={privacy.wallSegments}
        selected={privacy.wallAudience}
        onSelect={privacy.onWallAudienceChange}
      />
      <SettingsChoice
        label="Who can message me"
        hint="Others land in message requests."
        segments={privacy.dmSegments}
        selected={privacy.dmAudience}
        onSelect={privacy.onDmAudienceChange}
      />
      <p className="privacy_preferences_blocked">{privacy.blockedLabel}</p>
    </SettingsPanel>
  );
}
