-- CreateEnum
CREATE TYPE "ServiceInputType" AS ENUM ('CREDENTIALS', 'LINK_ONLY', 'UID_ONLY', 'OTHER');

-- AlterEnum
ALTER TYPE "PaymentMethod" ADD VALUE 'WALLET';

-- AlterEnum
ALTER TYPE "SkinTradeStatus" ADD VALUE 'PAID';

-- DropForeignKey
ALTER TABLE "payments" DROP CONSTRAINT "payments_order_id_fkey";

-- AlterTable
ALTER TABLE "game_topup_services" ADD COLUMN     "input_type" "ServiceInputType" NOT NULL DEFAULT 'UID_ONLY';

-- AlterTable
ALTER TABLE "payments" ALTER COLUMN "order_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "topup_requests" ADD COLUMN     "facebook_link" TEXT,
ADD COLUMN     "target_uid" TEXT,
ADD COLUMN     "user_note" TEXT,
ALTER COLUMN "game_username" DROP NOT NULL,
ALTER COLUMN "game_password" DROP NOT NULL;

-- AlterTable
ALTER TABLE "wallet_transactions" ADD COLUMN     "payment_id" TEXT;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
