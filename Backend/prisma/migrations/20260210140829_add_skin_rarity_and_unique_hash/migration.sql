/*
  Warnings:

  - A unique constraint covering the columns `[market_hash_name]` on the table `cs2_skins` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "cs2_skins" ADD COLUMN     "rarity" TEXT NOT NULL DEFAULT 'Mil-Spec';

-- CreateIndex
CREATE UNIQUE INDEX "cs2_skins_market_hash_name_key" ON "cs2_skins"("market_hash_name");

-- CreateIndex
CREATE INDEX "cs2_skins_rarity_idx" ON "cs2_skins"("rarity");
