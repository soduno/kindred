import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import type { SettingsSection } from "@/types/settings";
import "@/scss/components/settings/settings-nav.scss";

interface NavSection {
  id: SettingsSection;
  label: string;
  icon: IconName;
  current: boolean;
}

interface SettingsNavProps {
  sections: NavSection[];
  onSelect: (section: SettingsSection) => void;
}

export function SettingsNav({ sections, onSelect }: SettingsNavProps) {
  return (
    <nav className="settings_nav" aria-label="Settings sections">
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          className="settings_nav_item"
          aria-current={section.current ? "page" : undefined}
          onClick={() => onSelect(section.id)}
        >
          <Icon name={section.icon} size="sm" />
          {section.label}
        </button>
      ))}
    </nav>
  );
}
