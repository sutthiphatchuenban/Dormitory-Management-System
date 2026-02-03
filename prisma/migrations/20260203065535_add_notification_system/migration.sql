-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('MAINTENANCE_NEW', 'MAINTENANCE_STATUS', 'INVOICE_PENDING', 'INVOICE_OVERDUE', 'INVOICE_PAID', 'PAYMENT_RECEIVED', 'CONTRACT_EXPIRING', 'ANNOUNCEMENT');

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);
