"use client";

import { ReactionBar } from "@/components/feed/reaction-bar";
import { PostReplyItem } from "@/components/post/post-reply-item";
import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { IconLink } from "@/components/ui/icon-link";
import { InlineField } from "@/components/ui/inline-field";
import { MenuButton } from "@/components/ui/menu-button";
import { PersonLink } from "@/components/ui/person-link";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { POST_BODY_MAX } from "@/constants/feed/feed.constants";
import { usePostPage } from "@/hooks/post/use-post-page";
import "@/scss/components/post/post-page.scss";

export function PostPage({ postId }: { postId: string }) {
  const page = usePostPage(postId);

  return (
    <main className="post_page">
      <div className="post_page_column">
        <header className="post_page_top">
          <IconLink href="/" icon="chevron-left" label="Back to feed" />
          <h1 className="post_page_heading">Post</h1>
        </header>
        {page.loading && <SkeletonList count={2} shape="card" label="Loading post" />}
        {page.missing && <p className="post_page_empty">This post doesn't exist or isn't visible to you.</p>}
        {page.post && (
          <>
            <article className="post_page_post">
              <div className="post_page_author">
                <Avatar initials={page.post.author.initials} tone={page.post.author.tone} size="lg" />
                <div className="post_page_byline">
                  <p className="post_page_name">
                    <PersonLink href={page.authorHref}>{page.post.author.name}</PersonLink>
                  </p>
                  <p className="post_page_meta">{page.meta}</p>
                </div>
                {!page.isOwnPost && (
                  <CompactButton aria-pressed={page.authorFollowed} onClick={page.onToggleFollow}>
                    {page.followLabel}
                  </CompactButton>
                )}
                <MenuButton label="More options" items={page.menuItems} />
              </div>
              <p className="post_page_body">{page.post.body}</p>
              <ReactionBar row={page.reactions} onReact={page.onReact} />
              <p className="post_page_stats">
                {page.stats.map((stat) => (
                  <span key={stat.label}>
                    <strong className="post_page_stat">{stat.value}</strong> {stat.label}
                  </span>
                ))}
              </p>
            </article>
            <form className="post_page_reply" onSubmit={page.onSubmit}>
              <Avatar initials={page.initials} tone="brand" size="sm" />
              <InlineField
                label="Write a reply"
                maxLength={POST_BODY_MAX}
                placeholder={page.replyPlaceholder}
                value={page.draft}
                onChange={page.onDraftChange}
              />
              <CompactButton type="submit" tone="brand" size="md" disabled={page.replyDisabled}>
                {page.replyLabel}
              </CompactButton>
            </form>
            <div className="post_page_replies_head">
              <h2 className="post_page_replies_title">Replies</h2>
              <span className="post_page_replies_hint">Top first</span>
            </div>
            {page.noReplies && <p className="post_page_empty">No replies yet. Be the first to reply.</p>}
            {page.replies.map((reply) => (
              <PostReplyItem key={reply.id} reply={reply} />
            ))}
          </>
        )}
      </div>
    </main>
  );
}
