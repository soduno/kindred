-- CreateEnum
CREATE TYPE "dm_audience" AS ENUM ('everyone', 'followers', 'nobody');

-- CreateTable
CREATE TABLE "user_settings" (
    "user_id" UUID NOT NULL,
    "show_online" BOOLEAN NOT NULL DEFAULT true,
    "findable_by_email" BOOLEAN NOT NULL DEFAULT true,
    "dm_audience" "dm_audience" NOT NULL DEFAULT 'everyone',
    "notify_reactions" BOOLEAN NOT NULL DEFAULT true,
    "notify_replies" BOOLEAN NOT NULL DEFAULT true,
    "notify_follows" BOOLEAN NOT NULL DEFAULT true,
    "notify_messages" BOOLEAN NOT NULL DEFAULT true,
    "email_digest" BOOLEAN NOT NULL DEFAULT false,
    "show_sensitive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("user_id")
);

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
