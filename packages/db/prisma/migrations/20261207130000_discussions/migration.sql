-- CreateEnum
CREATE TYPE "discussion_topic" AS ENUM ('dev', 'music', 'design', 'photography', 'local');

-- AlterTable
ALTER TABLE "posts" ADD COLUMN     "community_id" UUID,
ADD COLUMN     "last_reply_at" TIMESTAMPTZ(3),
ADD COLUMN     "pinned" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "title" TEXT;

-- CreateTable
CREATE TABLE "communities" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "topic" "discussion_topic" NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "member_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "communities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_members" (
    "community_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "joined_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_read_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "community_members_pkey" PRIMARY KEY ("community_id","user_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "communities_slug_key" ON "communities"("slug");

-- CreateIndex
CREATE INDEX "community_members_user_id_idx" ON "community_members"("user_id");

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_community_id_fkey" FOREIGN KEY ("community_id") REFERENCES "communities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_members" ADD CONSTRAINT "community_members_community_id_fkey" FOREIGN KEY ("community_id") REFERENCES "communities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_members" ADD CONSTRAINT "community_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Not expressible in Prisma.
-- A discussion is a top-level post with a title; nothing else has one.
ALTER TABLE "posts" ADD CONSTRAINT "posts_discussion_shape" CHECK (
  (community_id IS NULL AND title IS NULL)
  OR (community_id IS NOT NULL AND reply_to_id IS NULL AND wall_owner_id IS NULL
      AND char_length(title) BETWEEN 5 AND 140)
);
ALTER TABLE "communities" ADD CONSTRAINT "communities_member_count_nonneg" CHECK (member_count >= 0);

-- Discussions newest first: all of them, and per community (Joined tab and unread counts).
CREATE INDEX "posts_discussions_idx" ON "posts" ("id" DESC)
  WHERE community_id IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX "posts_community_discussions_idx" ON "posts" ("community_id", "id" DESC)
  WHERE community_id IS NOT NULL AND deleted_at IS NULL;

-- The communities people can join. New ones are added by migrations until there's a way to start one.
INSERT INTO "communities" ("id", "slug", "name", "topic", "description") VALUES
  ('01a24fbb-3a80-71f3-b5bd-a77ed17b25d0', 'backend-builders', 'Backend Builders', 'dev', 'APIs, databases and the systems behind them.'),
  ('01a24fbb-3a81-7e37-932d-9892c7749858', 'interface-nerds', 'Interface Nerds', 'design', 'UI, UX and the craft of making things clear.'),
  ('01a24fbb-3a82-75de-9f8e-d4796c3706ee', 'bedroom-producers', 'Bedroom Producers', 'music', 'Beats, synths and mixing at home.'),
  ('01a24fbb-3a83-7b5e-b5d9-8cc5baea4e87', 'nordic-light', 'Nordic Light', 'photography', 'Photography in the Nordic light.'),
  ('01a24fbb-3a84-7d05-96ae-592e803b6ff0', 'copenhagen-makers', 'Copenhagen Makers', 'local', 'Makers, meetups and workshops around Copenhagen.');
