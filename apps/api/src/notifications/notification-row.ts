import type { NotificationDto, NotificationType, PublicUser, ReactionKind } from "@some/contracts";

export interface NotificationRow {
  id: string;
  type: NotificationType;
  actor_count: number;
  subject_id: string | null;
  excerpt: string | null;
  reaction_kind: ReactionKind | null;
  read_at: Date | null;
  created_at: Date;
  actors: PublicUser[];
  following_back: boolean;
}

/** Posts are the subject of every type except follows. */
const ABOUT_A_POST: readonly NotificationType[] = ["reaction", "reply", "mention", "wall_post"];

export function toNotification(row: NotificationRow): NotificationDto {
  return {
    id: row.id,
    type: row.type,
    actors: row.actors,
    actorCount: row.actor_count,
    postId: ABOUT_A_POST.includes(row.type) ? row.subject_id : null,
    excerpt: row.excerpt,
    reactionKind: row.reaction_kind,
    followingBack: row.following_back,
    read: row.read_at !== null,
    createdAt: row.created_at.toISOString(),
  };
}
