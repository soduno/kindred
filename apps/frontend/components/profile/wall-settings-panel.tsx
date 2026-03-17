"use client";

import { RadioCards } from "@/components/ui/radio-cards";
import { Switch } from "@/components/ui/switch";
import { useWallSettingsPanel } from "@/hooks/profile/use-wall-settings-panel";
import "@/scss/components/profile/wall-settings-panel.scss";

export function WallSettingsPanel() {
  const panel = useWallSettingsPanel();

  return (
    <aside className="wall_settings_panel" aria-labelledby="wall-settings-title" aria-busy={panel.loading}>
      <div>
        <h2 id="wall-settings-title" className="wall_settings_panel_title">
          Wall settings
        </h2>
        <p className="wall_settings_panel_intro">You decide what shows up on your wall.</p>
      </div>
      <RadioCards
        legend="Who can post on my wall"
        options={panel.audienceOptions}
        selected={panel.audience}
        onSelect={panel.onAudienceChange}
      />
      <div className="wall_settings_panel_switches">
        {panel.switches.map((item) => (
          <Switch
            key={item.key}
            label={item.label}
            hint={item.hint}
            checked={item.checked}
            onChange={(checked) => panel.onSwitchChange(item.key, checked)}
          />
        ))}
      </div>
    </aside>
  );
}
