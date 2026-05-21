import type { ReactNode } from "react";
import "@/scss/components/settings/settings-panel.scss";

export function SettingsPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="settings_panel">
      <h2 className="settings_panel_title">{title}</h2>
      {children}
    </section>
  );
}
