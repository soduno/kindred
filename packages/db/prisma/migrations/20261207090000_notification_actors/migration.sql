-- AlterTable
ALTER TABLE "notifications" ADD COLUMN     "reaction_kind" "reaction_kind";

-- CreateTable
CREATE TABLE "notification_actors" (
    "notification_id" UUID NOT NULL,
    "actor_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_actors_pkey" PRIMARY KEY ("notification_id","actor_id")
);

-- AddForeignKey
ALTER TABLE "notification_actors" ADD CONSTRAINT "notification_actors_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_actors" ADD CONSTRAINT "notification_actors_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Not expressible in Prisma: the list is ordered by latest activity (created_at is bumped when a
-- group grows), so it pages on (created_at, id).
CREATE INDEX "notifications_recipient_activity_idx" ON "notifications" ("recipient_id", "created_at" DESC, "id" DESC);

-- A group starts empty and counts each new actor as they're added.
ALTER TABLE "notifications" ALTER COLUMN "actor_count" SET DEFAULT 0;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_actor_count_nonneg" CHECK ("actor_count" >= 0);
