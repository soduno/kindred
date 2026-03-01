import { REACTIONS } from "@/constants/feed/feed.constants";
import { useOpenConversation } from "@/hooks/messages/use-open-conversation";
import { useFollowProfile } from "@/hooks/profile/use-follow-profile";
import { usePublicProfile } from "@/hooks/profile/use-public-profile";
import { useWallPosts } from "@/hooks/wall/use-wall-posts";
import { formatCount } from "@/lib/format/format-count";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import type { PublicProfile } from "@/types/profiles";

const REACTION_LABEL = new Map(REACTIONS.map((reaction) => [reaction.kind, reaction.label]));

const FOLLOW_LABEL: Record<PublicProfile["relationship"], string> = {
  me: "",
  following: "Following",
  requested: "Requested",
  none: "Follow",
};

function relationLabel(profile: PublicProfile): string {
  if (profile.followsYou) return "Follows you";
  if (profile.isPrivate) return "Private account";
  return "";
}

export function usePublicProfilePage(handle: string) {
  const profile = usePublicProfile(handle);
  const data = profile.data;
  const posts = useWallPosts(data?.id, "posts", data !== undefined && !data.locked);
  const followProfile = useFollowProfile(handle);
  const openConversation = useOpenConversation();
  const isFollowing = data?.relationship === "following" || data?.relationship === "requested";

  return {
    loading: profile.isPending,
    missing: profile.isError,
    profile: data,
    isMe: data?.relationship === "me",
    meta: data ? [`@${data.handle}`, data.city].filter(Boolean).join(" · ") : "",
    relationLabel: data ? relationLabel(data) : "",
    stats: [
      { label: "posts", value: formatCount(data?.stats.posts ?? 0) },
      { label: "followers", value: formatCount(data?.stats.followers ?? 0) },
      { label: "following", value: formatCount(data?.stats.following ?? 0) },
    ],
    isFollowing,
    followLabel: data ? FOLLOW_LABEL[data.relationship] : "Follow",
    messageLabel: openConversation.isPending ? "Opening…" : "Message",
    messageBusy: openConversation.isPending,
    onMessage: () => {
      if (data) openConversation.mutate({ id: data.id, name: data.name, initials: data.initials, tone: data.tone });
    },
    locked: data?.locked ?? false,
    posts: (posts.data ?? []).map((post) => ({
      ...post,
      timeAgo: formatTimeAgo(post.createdAt),
      verb: "",
      authorHref: null,
      reactionLabels: post.reactions.map(
        (reaction) => `${REACTION_LABEL.get(reaction.kind) ?? reaction.kind} ${reaction.count}`,
      ),
    })),
    noPosts: posts.isSuccess && posts.data.length === 0,
    onToggleFollow: () => {
      if (data) followProfile.mutate({ userId: data.id, following: !isFollowing });
    },
  };
}
