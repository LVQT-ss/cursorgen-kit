-- DropIndex
DROP INDEX "admin_activity_logs_admin_id_key";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "permissions" TEXT[] DEFAULT ARRAY[]::TEXT[];
