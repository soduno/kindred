import { Avatar } from "@/components/ui/avatar";
import type { AvatarTone } from "@/types/people";
import "@/scss/components/shell/sidebar-profile.scss";

interface SidebarProfileProps {
  name: string;
  handle: string;
  initials: string;
  tone: AvatarTone;
  followers: string;
  following: string;
}

export function SidebarProfile({ name, handle, initials, tone, followers, following }: SidebarProfileProps) {
  return (
    <div className="sidebar_profile">
      <Avatar initials={initials} size="profile" ring="brand" tone={tone} online />
      <div className="sidebar_profile_names">
        <p className="sidebar_profile_name">{name}</p>
        <p className="sidebar_profile_handle">{handle}</p>
      </div>
      <p className="sidebar_profile_stats">
        <span>
          <strong className="sidebar_profile_count">{followers}</strong> followers
        </span>
        <span>
          <strong className="sidebar_profile_count">{following}</strong> following
        </span>
      </p>
    </div>
  );
}
