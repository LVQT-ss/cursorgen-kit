/*
  Warnings:

  - You are about to drop the column `assigned_to` on the `chat_conversations` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "chat_conversations" DROP COLUMN "assigned_to",
ADD COLUMN     "assigned_to_id" TEXT,
ADD COLUMN     "resolved_at" TIMESTAMP(3),
ADD COLUMN     "resolved_by_id" TEXT;

-- AlterTable
ALTER TABLE "chat_messages" ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'SENT';

-- CreateTable
CREATE TABLE "chat_quick_replies" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "shortcut" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_quick_replies_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "chat_quick_replies_category_idx" ON "chat_quick_replies"("category");

-- CreateIndex
CREATE INDEX "chat_quick_replies_is_active_idx" ON "chat_quick_replies"("is_active");

-- CreateIndex
CREATE INDEX "chat_conversations_assigned_to_id_idx" ON "chat_conversations"("assigned_to_id");

-- CreateIndex
CREATE INDEX "chat_messages_status_idx" ON "chat_messages"("status");

-- AddForeignKey
ALTER TABLE "chat_conversations" ADD CONSTRAINT "chat_conversations_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_conversations" ADD CONSTRAINT "chat_conversations_resolved_by_id_fkey" FOREIGN KEY ("resolved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
