import type { SessionDto } from "@some/contracts";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import type { ActiveSession } from "@/types/settings";

/** "Chrome on Windows" with "Copenhagen · Active now" or "2 h ago" under it. */
export function toActiveSession(session: SessionDto): ActiveSession {
  const when = session.current ? "Active now" : `${formatTimeAgo(session.lastActiveAt)} ago`;
  return {
    id: session.id,
    name: session.device,
    meta: [session.location, when].filter(Boolean).join(" · "),
    current: session.current,
  };
}
