-- Add seller marketing fields to Product for richer product details pages.
ALTER TABLE "Product"
ADD COLUMN IF NOT EXISTS "aiDescription" TEXT,
ADD COLUMN IF NOT EXISTS "highlights" JSONB,
ADD COLUMN IF NOT EXISTS "specs" JSONB;
