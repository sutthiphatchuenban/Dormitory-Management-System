import { prisma } from "./prisma";
import { NotificationType } from "@/hooks/api/use-notifications";

interface CreateNotificationData {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
}

export async function createNotification(data: CreateNotificationData) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type,
        link: data.link,
      },
    });
    return notification;
  } catch (error) {
    console.error("Failed to create notification:", error);
    return null;
  }
}

// Notify admin about new maintenance request
export async function notifyMaintenanceNew(adminId: string, roomNumber: string, category: string) {
  return createNotification({
    userId: adminId,
    title: "คำขอซ่อมบำรุงใหม่",
    message: `มีคำขอซ่อม${category}จากห้อง ${roomNumber}`,
    type: "MAINTENANCE_NEW",
    link: "/admin/maintenance",
  });
}

// Notify tenant about maintenance status change
export async function notifyMaintenanceStatus(tenantId: string, roomNumber: string, status: string) {
  const statusLabels: Record<string, string> = {
    PENDING: "รอดำเนินการ",
    APPROVED: "อนุมัติแล้ว",
    IN_PROGRESS: "กำลังซ่อม",
    COMPLETED: "เสร็จสิ้น",
    CANCELLED: "ยกเลิก",
  };

  return createNotification({
    userId: tenantId,
    title: "อัปเดตสถานะซ่อมบำรุง",
    message: `คำขอซ่อมห้อง ${roomNumber} เปลี่ยนเป็น "${statusLabels[status] || status}"`,
    type: "MAINTENANCE_STATUS",
    link: "/tenant/maintenance",
  });
}

// Notify tenant about pending invoice
export async function notifyInvoicePending(tenantId: string, invoiceNumber: string, amount: number) {
  return createNotification({
    userId: tenantId,
    title: "บิลรอชำระ",
    message: `บิลเลขที่ ${invoiceNumber} จำนวน ${amount.toLocaleString()} บาท รอการชำระ`,
    type: "INVOICE_PENDING",
    link: `/tenant/invoices`,
  });
}

// Notify tenant about overdue invoice
export async function notifyInvoiceOverdue(tenantId: string, invoiceNumber: string, amount: number) {
  return createNotification({
    userId: tenantId,
    title: "บิลค้างชำระ",
    message: `บิลเลขที่ ${invoiceNumber} จำนวน ${amount.toLocaleString()} บาท ค้างชำระกรุณาชำระโดยด่วน`,
    type: "INVOICE_OVERDUE",
    link: `/tenant/invoices`,
  });
}

// Notify admin about payment received
export async function notifyPaymentReceived(adminId: string, roomNumber: string, amount: number) {
  return createNotification({
    userId: adminId,
    title: "รับชำระเงินแล้ว",
    message: `ห้อง ${roomNumber} ชำระเงิน ${amount.toLocaleString()} บาท`,
    type: "PAYMENT_RECEIVED",
    link: "/admin/billing/invoices",
  });
}

// Notify tenant that invoice is paid
export async function notifyInvoicePaid(tenantId: string, invoiceNumber: string) {
  return createNotification({
    userId: tenantId,
    title: "ชำระเงินสำเร็จ",
    message: `บิลเลขที่ ${invoiceNumber} ได้รับการยืนยันการชำระแล้ว`,
    type: "INVOICE_PAID",
    link: `/tenant/invoices`,
  });
}

// Notify about contract expiring
export async function notifyContractExpiring(userId: string, roomNumber: string, daysLeft: number) {
  return createNotification({
    userId,
    title: "สัญญาใกล้หมดอายุ",
    message: `สัญญาห้อง ${roomNumber} จะหมดอายุในอีก ${daysLeft} วัน`,
    type: "CONTRACT_EXPIRING",
    link: "/tenant/dashboard",
  });
}

// Send announcement notification to all users
export async function notifyAnnouncement(userId: string, title: string) {
  return createNotification({
    userId,
    title: "ประกาศใหม่",
    message: title,
    type: "ANNOUNCEMENT",
    link: "/tenant/announcements",
  });
}

// Get all admin users
export async function getAdminUsers() {
  const users = await prisma.user.findMany({
    where: {
      role: "ADMIN",
    },
    select: {
      id: true,
    },
  });
  return users;
}
