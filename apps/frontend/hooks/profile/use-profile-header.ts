import { useState } from "react";
import { SHARE_CONFIRM_MS } from "@/constants/wall/wall.constants";
import { useMe } from "@/hooks/shell/use-me";
import { formatCount } from "@/lib/format/format-count";

export function useProfileHeader() {
  const me = useMe().data;
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);

  async function share() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), SHARE_CONFIRM_MS);
  }

  return {
    loading: !me,
    me,
    editing,
    onEdit: () => setEditing(true),
    onCloseEdit: () => setEditing(false),
    name: me?.name ?? "",
    initials: me?.initials ?? "",
    tone: me?.tone,
    meta: me ? [`@${me.handle}`, me.city].filter(Boolean).join(" · ") : "",
    bio: me?.bio ?? "",
    stats: [
      { label: "posts", value: formatCount(me?.stats.posts ?? 0) },
      { label: "followers", value: formatCount(me?.stats.followers ?? 0) },
      { label: "following", value: formatCount(me?.stats.following ?? 0) },
    ],
    shareLabel: copied ? "Link copied" : "Share profile",
    onShare: share,
  };
}
