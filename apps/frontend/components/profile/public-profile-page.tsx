"use client";

import { WallPostCard } from "@/components/profile/wall-post-card";
import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { usePublicProfilePage } from "@/hooks/profile/use-public-profile-page";
import "@/scss/components/profile/public-profile-page.scss";

export function PublicProfilePage({ handle }: { handle: string }) {
  const page = usePublicProfilePage(handle);

  if (page.missing) {
    return <p className="public_profile_page_missing">This profile doesn't exist or isn't visible to you.</p>;
  }

  return (
    <main className="public_profile_page">
      {page.loading && <SkeletonList count={3} shape="card" label="Loading profile" />}
      {page.profile && (
        <>
          <section className="public_profile_page_card">
            <div className="public_profile_page_cover" />
            <div className="public_profile_page_identity">
              <div className="public_profile_page_who">
                <span className="public_profile_page_avatar">
                  <Avatar initials={page.profile.initials} tone={page.profile.tone} size="cover" ring="cover" />
                </span>
                <div className="public_profile_page_names">
                  <h1 className="public_profile_page_name">{page.profile.name}</h1>
                  <p className="public_profile_page_meta">{page.meta}</p>
                  {page.relationLabel && <p className="public_profile_page_mutual">{page.relationLabel}</p>}
                </div>
              </div>
              {!page.isMe && (
                <div className="public_profile_page_actions">
                  <CompactButton size="md" disabled={page.messageBusy} onClick={page.onMessage}>
                    <Icon name="mail" size="sm" />
                    {page.messageLabel}
                  </CompactButton>
                  <CompactButton
                    size="md"
                    tone={page.isFollowing ? "quiet" : "brand"}
                    aria-pressed={page.isFollowing}
                    onClick={page.onToggleFollow}
                  >
                    {page.followLabel}
                  </CompactButton>
                </div>
              )}
            </div>
            <div className="public_profile_page_about">
              <p className="public_profile_page_bio">{page.profile.bio}</p>
              <p className="public_profile_page_stats">
                {page.stats.map((stat) => (
                  <span key={stat.label}>
                    <strong className="public_profile_page_count">{stat.value}</strong> {stat.label}
                  </span>
                ))}
              </p>
            </div>
          </section>
          <section className="public_profile_page_posts" aria-labelledby="public-profile-posts">
            <h2 id="public-profile-posts" className="public_profile_page_title">
              Posts
            </h2>
            {page.locked && (
              <p className="public_profile_page_empty">This account is private. Follow it to see their posts.</p>
            )}
            {page.noPosts && <p className="public_profile_page_empty">No posts yet.</p>}
            {page.posts.map((post) => (
              <WallPostCard key={post.id} post={post} />
            ))}
          </section>
        </>
      )}
    </main>
  );
}
