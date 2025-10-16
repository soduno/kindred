-- Wall audiences as the app names them: "nobody" becomes "me", and "friends" (mutual follows) is new.
ALTER TYPE "wall_policy" RENAME VALUE 'nobody' TO 'me';
ALTER TYPE "wall_policy" ADD VALUE 'friends' BEFORE 'me';

-- AlterTable
ALTER TABLE "users" ADD COLUMN "wall_show_reposts" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "wall_show_tagged" BOOLEAN NOT NULL DEFAULT true;
