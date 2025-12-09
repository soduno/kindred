import type { AvatarTone } from "@/types/people";
import "@/scss/components/ui/avatar.scss";

export type AvatarSize = "tiny" | "mini" | "xs" | "sm" | "md" | "lg" | "group" | "xl" | "profile" | "cover";

interface AvatarProps {
  initials: string;
  tone?: AvatarTone;
  size?: AvatarSize;
  ring?: "brand" | "quiet" | "cover";
  shape?: "circle" | "square";
  online?: boolean;
}

export function Avatar({ initials, tone = "slate", size = "md", ring, shape = "circle", online = false }: AvatarProps) {
  return (
    <span className="avatar" data-tone={tone} data-size={size} data-ring={ring} data-shape={shape} aria-hidden="true">
      {initials}
      {online && <span className="avatar_online" />}
    </span>
  );
}
