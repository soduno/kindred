import type { DiscussionDto } from "@some/contracts";
import { toPerson } from "@/lib/people/to-person";
import type { GroupThread } from "@/types/discussions";

export function toGroupThread(discussion: DiscussionDto): GroupThread {
  return {
    id: discussion.id,
    groupId: discussion.community.slug,
    communityId: discussion.community.id,
    groupName: discussion.community.name,
    author: toPerson(discussion.author),
    handle: discussion.author.handle,
    pinned: discussion.pinned,
    createdAt: discussion.createdAt,
    title: discussion.title,
    body: discussion.excerpt,
    reactionTotal: discussion.voteCount,
    myReaction: discussion.myReaction,
    commentCount: discussion.replyCount,
  };
}
