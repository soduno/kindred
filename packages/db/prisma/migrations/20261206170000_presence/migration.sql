-- Shown as "Active 25 min ago" once someone's last realtime connection closes.
ALTER TABLE "users" ADD COLUMN "last_seen_at" TIMESTAMPTZ(3);
