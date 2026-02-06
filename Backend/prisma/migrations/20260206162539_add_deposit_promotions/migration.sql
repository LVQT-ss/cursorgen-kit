-- CreateTable
CREATE TABLE "deposit_promotions" (
    "id" TEXT NOT NULL,
    "name_vi" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "description_vi" TEXT,
    "description_en" TEXT,
    "discount_percent" DECIMAL(5,2) NOT NULL,
    "min_amount" DECIMAL(15,2),
    "max_bonus" DECIMAL(15,2),
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "deposit_promotions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "deposit_promotions_is_active_idx" ON "deposit_promotions"("is_active");

-- CreateIndex
CREATE INDEX "deposit_promotions_start_date_idx" ON "deposit_promotions"("start_date");

-- CreateIndex
CREATE INDEX "deposit_promotions_end_date_idx" ON "deposit_promotions"("end_date");
