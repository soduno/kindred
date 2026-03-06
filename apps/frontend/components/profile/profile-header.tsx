"use client";

import { ProfileEditForm } from "@/components/profile/profile-edit-form";
import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { Dialog } from "@/components/ui/dialog";
import { useProfileHeader } from "@/hooks/profile/use-profile-header";
import "@/scss/components/profile/profile-header.scss";

export function ProfileHeader() {
  const header = useProfileHeader();

  return (
    <header className="profile_header" aria-busy={header.loading}>
      <div className="profile_header_cover">
        <svg className="profile_header_ridges" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
          <path
            className="profile_header_ridge_far"
            d="M0 70 L90 35 L170 65 L260 20 L350 60 L440 30 L520 55 L600 35 L600 120 L0 120 Z"
          />
          <path
            className="profile_header_ridge_near"
            d="M0 95 L130 60 L240 90 L340 55 L450 85 L600 65 L600 120 L0 120 Z"
          />
        </svg>
      </div>
      <div className="profile_header_identity">
        <div className="profile_header_who">
          <span className="profile_header_avatar">
            <Avatar initials={header.initials} tone={header.tone} size="cover" ring="cover" />
          </span>
          <div className="profile_header_names">
            <h1 className="profile_header_name">{header.name}</h1>
            <p className="profile_header_meta">{header.meta}</p>
          </div>
        </div>
        <div className="profile_header_actions">
          <CompactButton size="md" onClick={header.onEdit} disabled={header.loading}>
            Edit profile
          </CompactButton>
          <CompactButton size="md" tone="brand" onClick={header.onShare}>
            {header.shareLabel}
          </CompactButton>
        </div>
        <Dialog open={header.editing} title="Edit profile" onClose={header.onCloseEdit}>
          {header.me && <ProfileEditForm me={header.me} onSaved={header.onCloseEdit} />}
        </Dialog>
      </div>
      <div className="profile_header_about">
        <p className="profile_header_bio">{header.bio}</p>
        <p className="profile_header_stats">
          {header.stats.map((stat) => (
            <span key={stat.label}>
              <strong className="profile_header_count">{stat.value}</strong> {stat.label}
            </span>
          ))}
        </p>
      </div>
    </header>
  );
}
