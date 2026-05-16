"use client";

import { ChangePasswordForm } from "@/components/settings/change-password-form";
import { SettingsPanel } from "@/components/settings/settings-panel";
import { CompactButton } from "@/components/ui/compact-button";
import { Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { TextButton } from "@/components/ui/text-button";
import { useSecuritySettings } from "@/hooks/settings/use-security-settings";
import "@/scss/components/settings/security-settings.scss";

export function SecuritySettings() {
  const security = useSecuritySettings();

  return (
    <SettingsPanel title="Security">
      <div className="security_settings_row">
        <div>
          <p className="security_settings_label">Password</p>
          <p className="security_settings_hint">{security.passwordChangedAgo}</p>
        </div>
        <CompactButton onClick={security.onOpenPassword}>Change password</CompactButton>
      </div>
      <p className="security_settings_heading">Active sessions</p>
      <ul className="security_settings_sessions">
        {security.sessions.map((session) => (
          <li key={session.id} className="security_settings_session">
            <div className="security_settings_device">
              <p className="security_settings_label">{session.name}</p>
              <p className="security_settings_hint">{session.meta}</p>
            </div>
            {session.current ? (
              <span className="security_settings_current">This device</span>
            ) : (
              <TextButton onClick={() => security.onEndSession(session.id)}>Log out</TextButton>
            )}
          </li>
        ))}
      </ul>
      <div className="security_settings_danger">
        <CompactButton onClick={security.onDownload}>
          <Icon name="download" size="sm" />
          Download my data
        </CompactButton>
      </div>
      <Dialog open={security.passwordOpen} title="Change password" onClose={security.onCloseDialog}>
        <ChangePasswordForm onDone={security.onPasswordDone} />
      </Dialog>
    </SettingsPanel>
  );
}
