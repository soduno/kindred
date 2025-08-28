-- Accounts: email (sign-up, login, password reset), profile text, password age.
-- Email is nullable only for accounts created before it was required; CITEXT makes it case-insensitive.

-- AlterTable
ALTER TABLE "refresh_tokens" ADD COLUMN     "user_agent" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "country" CHAR(2),
ADD COLUMN     "email" CITEXT,
ADD COLUMN     "location" TEXT,
ADD COLUMN     "password_changed_at" TIMESTAMPTZ(3);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "used_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_token_hash_key" ON "password_reset_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "password_reset_tokens_user_id_idx" ON "password_reset_tokens"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ─── Hand-written: constraints Prisma can't express ──────────────────────────

-- Country is an upper-case ISO 3166-1 alpha-2 code.
ALTER TABLE "users" ADD CONSTRAINT "users_country_iso2" CHECK ("country" ~ '^[A-Z]{2}$');

-- "Active sessions" reads a user's live refresh tokens only; revoked ones pile up with every rotation.
CREATE INDEX "refresh_tokens_active_idx" ON "refresh_tokens" ("user_id", "created_at" DESC) WHERE "revoked_at" IS NULL;
