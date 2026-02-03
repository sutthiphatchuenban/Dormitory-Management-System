import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type NotificationType =
  | "MAINTENANCE_NEW"
  | "MAINTENANCE_STATUS"
  | "INVOICE_PENDING"
  | "INVOICE_OVERDUE"
  | "INVOICE_PAID"
  | "PAYMENT_RECEIVED"
  | "CONTRACT_EXPIRING"
  | "ANNOUNCEMENT";

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

const typeLabels: Record<NotificationType, string> = {
  MAINTENANCE_NEW: "คำขอซ่อมใหม่",
  MAINTENANCE_STATUS: "อัปเดตซ่อม",
  INVOICE_PENDING: "บิลรอชำระ",
  INVOICE_OVERDUE: "บิลค้างชำระ",
  INVOICE_PAID: "ชำระแล้ว",
  PAYMENT_RECEIVED: "รับชำระแล้ว",
  CONTRACT_EXPIRING: "สัญญาใกล้หมด",
  ANNOUNCEMENT: "ประกาศ",
};

const typeColors: Record<NotificationType, string> = {
  MAINTENANCE_NEW: "bg-blue-500",
  MAINTENANCE_STATUS: "bg-yellow-500",
  INVOICE_PENDING: "bg-orange-500",
  INVOICE_OVERDUE: "bg-red-500",
  INVOICE_PAID: "bg-green-500",
  PAYMENT_RECEIVED: "bg-green-500",
  CONTRACT_EXPIRING: "bg-purple-500",
  ANNOUNCEMENT: "bg-gray-500",
};

export function getNotificationTypeLabel(type: NotificationType): string {
  return typeLabels[type] || type;
}

export function getNotificationTypeColor(type: NotificationType): string {
  return typeColors[type] || "bg-gray-500";
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response = await api.get<{ notifications: Notification[]; unreadCount: number }>(
        "/notifications"
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch notifications");
      }
      return response.data;
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.patch<void>("/notifications", {});
      if (!response.success) {
        throw new Error(response.error || "Failed to mark notifications as read");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
