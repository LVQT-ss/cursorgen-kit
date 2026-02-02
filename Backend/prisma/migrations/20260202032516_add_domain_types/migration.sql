-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "domain_type_id" TEXT;

-- AlterTable
ALTER TABLE "cs2_skins" ADD COLUMN     "category_id" TEXT;

-- AlterTable
ALTER TABLE "game_topup_services" ADD COLUMN     "category_id" TEXT;

-- CreateTable
CREATE TABLE "domain_types" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "slug_vi" TEXT NOT NULL,
    "slug_en" TEXT NOT NULL,
    "name_vi" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "domain_types_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "domain_types_code_key" ON "domain_types"("code");

-- CreateIndex
CREATE UNIQUE INDEX "domain_types_slug_vi_key" ON "domain_types"("slug_vi");

-- CreateIndex
CREATE UNIQUE INDEX "domain_types_slug_en_key" ON "domain_types"("slug_en");

-- CreateIndex
CREATE INDEX "domain_types_code_idx" ON "domain_types"("code");

-- CreateIndex
CREATE INDEX "domain_types_is_active_idx" ON "domain_types"("is_active");

-- CreateIndex
CREATE INDEX "categories_domain_type_id_idx" ON "categories"("domain_type_id");

-- CreateIndex
CREATE INDEX "cs2_skins_category_id_idx" ON "cs2_skins"("category_id");

-- CreateIndex
CREATE INDEX "game_topup_services_category_id_idx" ON "game_topup_services"("category_id");

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_domain_type_id_fkey" FOREIGN KEY ("domain_type_id") REFERENCES "domain_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_topup_services" ADD CONSTRAINT "game_topup_services_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cs2_skins" ADD CONSTRAINT "cs2_skins_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
