-- CreateEnum
CREATE TYPE "story_background" AS ENUM ('tomato', 'deep_red', 'panel', 'night', 'light');

-- CreateEnum
CREATE TYPE "story_font" AS ENUM ('bold', 'classic', 'mono');

-- CreateEnum
CREATE TYPE "story_audience" AS ENUM ('public', 'followers');

-- CreateTable
CREATE TABLE "stories" (
    "id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "background" "story_background" NOT NULL,
    "font" "story_font" NOT NULL,
    "audience" "story_audience" NOT NULL,
    "location" TEXT,
    "mention" TEXT,
    "has_poll" BOOLEAN NOT NULL DEFAULT false,
    "poll_yes" INTEGER NOT NULL DEFAULT 0,
    "poll_no" INTEGER NOT NULL DEFAULT 0,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "reaction_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "stories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "story_views" (
    "story_id" UUID NOT NULL,
    "viewer_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "story_views_pkey" PRIMARY KEY ("story_id","viewer_id")
);

-- CreateTable
CREATE TABLE "story_votes" (
    "story_id" UUID NOT NULL,
    "voter_id" UUID NOT NULL,
    "yes" BOOLEAN NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "story_votes_pkey" PRIMARY KEY ("story_id","voter_id")
);

-- CreateTable
CREATE TABLE "story_reactions" (
    "story_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "kind" "reaction_kind" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "story_reactions_pkey" PRIMARY KEY ("story_id","user_id")
);

-- CreateIndex
CREATE INDEX "stories_author_id_expires_at_idx" ON "stories"("author_id", "expires_at");

-- AddForeignKey
ALTER TABLE "stories" ADD CONSTRAINT "stories_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_views" ADD CONSTRAINT "story_views_story_id_fkey" FOREIGN KEY ("story_id") REFERENCES "stories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_views" ADD CONSTRAINT "story_views_viewer_id_fkey" FOREIGN KEY ("viewer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_votes" ADD CONSTRAINT "story_votes_story_id_fkey" FOREIGN KEY ("story_id") REFERENCES "stories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_votes" ADD CONSTRAINT "story_votes_voter_id_fkey" FOREIGN KEY ("voter_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_reactions" ADD CONSTRAINT "story_reactions_story_id_fkey" FOREIGN KEY ("story_id") REFERENCES "stories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_reactions" ADD CONSTRAINT "story_reactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Constraints Prisma can't express.
ALTER TABLE "stories" ADD CONSTRAINT "stories_body_length" CHECK (char_length("body") BETWEEN 1 AND 140);
ALTER TABLE "stories" ADD CONSTRAINT "stories_counters_nonneg"
  CHECK ("poll_yes" >= 0 AND "poll_no" >= 0 AND "view_count" >= 0 AND "reaction_count" >= 0);

-- "Who viewed my story", newest first.
CREATE INDEX "story_views_story_id_created_at_idx" ON "story_views"("story_id", "created_at" DESC);
