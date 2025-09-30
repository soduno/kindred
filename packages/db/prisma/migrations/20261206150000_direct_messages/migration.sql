-- Unread messages per member, kept in step with every send and read (never counted on a read path).
ALTER TABLE "conversation_members" ADD COLUMN "unread_count" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "conversation_members" ADD CONSTRAINT "conversation_members_unread_nonneg" CHECK ("unread_count" >= 0);

-- The inbox lists a user's conversations by latest activity.
CREATE INDEX "conversations_activity_idx" ON "conversations" ((COALESCE("last_message_at", "created_at")) DESC, "id" DESC);
