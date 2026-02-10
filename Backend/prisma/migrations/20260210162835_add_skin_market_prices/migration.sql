-- AlterTable
ALTER TABLE "cs2_skins" ADD COLUMN     "collection" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "market_price_usd" DECIMAL(15,2),
ADD COLUMN     "market_price_vnd" DECIMAL(15,2),
ADD COLUMN     "rarity_color" TEXT;

-- CreateIndex
CREATE INDEX "cs2_skins_market_hash_name_idx" ON "cs2_skins"("market_hash_name");
