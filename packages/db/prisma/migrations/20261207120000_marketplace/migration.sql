-- CreateEnum
CREATE TYPE "listing_category" AS ENUM ('music', 'bikes', 'home', 'cameras', 'clothes', 'tech');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "saved_listing_count" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "listings" (
    "id" UUID NOT NULL,
    "seller_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "price_amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'DKK',
    "category" "listing_category" NOT NULL,
    "area" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "condition" TEXT,
    "delivery" TEXT NOT NULL,
    "payment" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(3),

    CONSTRAINT "listings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listing_photos" (
    "listing_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "media_id" UUID NOT NULL,
    "caption" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "listing_photos_pkey" PRIMARY KEY ("listing_id","position")
);

-- CreateTable
CREATE TABLE "listing_saves" (
    "user_id" UUID NOT NULL,
    "listing_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "listing_saves_pkey" PRIMARY KEY ("user_id","listing_id")
);

-- CreateIndex
CREATE INDEX "listing_saves_listing_id_idx" ON "listing_saves"("listing_id");

-- AddForeignKey
ALTER TABLE "listings" ADD CONSTRAINT "listings_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_photos" ADD CONSTRAINT "listing_photos_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_photos" ADD CONSTRAINT "listing_photos_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_saves" ADD CONSTRAINT "listing_saves_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_saves" ADD CONSTRAINT "listing_saves_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Not expressible in Prisma: checks, partial indexes and the trigram search index.
ALTER TABLE "listings" ADD CONSTRAINT "listings_title_length" CHECK (char_length(title) BETWEEN 3 AND 80);
ALTER TABLE "listings" ADD CONSTRAINT "listings_price_nonneg" CHECK (price_amount >= 0);
ALTER TABLE "listing_photos" ADD CONSTRAINT "listing_photos_position_range" CHECK (position BETWEEN 0 AND 7);
ALTER TABLE "users" ADD CONSTRAINT "users_saved_listing_count_nonneg" CHECK (saved_listing_count >= 0);

-- The live list, newest first: all categories and one category.
CREATE INDEX "listings_live_idx" ON "listings" ("id" DESC) WHERE deleted_at IS NULL;
CREATE INDEX "listings_live_category_idx" ON "listings" ("category", "id" DESC) WHERE deleted_at IS NULL;

-- Title search is ILIKE '%…%', which only a trigram index can serve.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX "listings_title_trgm_idx" ON "listings" USING gin (title gin_trgm_ops) WHERE deleted_at IS NULL;
