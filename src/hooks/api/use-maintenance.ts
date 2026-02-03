import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  category: "PLUMBING" | "ELECTRICAL" | "APPLIANCE" | "FURNITURE" | "STRUCTURAL" | "CLEANING" | "OTHER";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "PENDING" | "APPROVED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  images: string[];
  roomId: string;
  room?: {
    roomNumber: string;
  };
  requestedBy: string;
  assignedTo?: string;
  assignedStaff?: {
    id: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  completedAt?: string;
  cost?: number;
  rating?: number;
  feedback?: string;
  createdAt: string;
}

export interface CreateMaintenanceData {
  title: string;
  description: string;
  category: "PLUMBING" | "ELECTRICAL" | "APPLIANCE" | "FURNITURE" | "STRUCTURAL" | "CLEANING" | "OTHER";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  images?: string[];
  roomId?: string;
}

export interface UpdateMaintenanceData {
  status?: "PENDING" | "APPROVED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  assignedTo?: string;
  cost?: number;
  title?: string;
  description?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
}

export interface SubmitRatingData {
  rating: number;
  feedback?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  PLUMBING: "ประปา",
  ELECTRICAL: "ไฟฟ้า",
  APPLIANCE: "เครื่องใช้ไฟฟ้า",
  FURNITURE: "เฟอร์นิเจอร์",
  STRUCTURAL: "โครงสร้าง",
  CLEANING: "ทำความสะอาด",
  OTHER: "อื่นๆ",
};

const PRIORITY_LABELS: Record<string, string> = {
  LOW: "ต่ำ",
  MEDIUM: "ปานกลาง",
  HIGH: "สูง",
  URGENT: "ด่วน",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "รอดำเนินการ",
  APPROVED: "อนุมัติแล้ว",
  IN_PROGRESS: "กำลังซ่อม",
  COMPLETED: "เสร็จสิ้น",
  CANCELLED: "ยกเลิก",
};

export function getCategoryLabel(category: string): string {
  return CATEGORY_LABELS[category] || category;
}

export function getPriorityLabel(priority: string): string {
  return PRIORITY_LABELS[priority] || priority;
}

export function getStatusLabel(status: string): string {
  return STATUS_LABELS[status] || status;
}

export function useMaintenanceRequests(params?: {
  status?: string;
  priority?: string;
  roomId?: string;
}) {
  return useQuery({
    queryKey: ["maintenance", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params?.status) searchParams.append("status", params.status);
      if (params?.priority) searchParams.append("priority", params.priority);
      if (params?.roomId) searchParams.append("roomId", params.roomId);

      const query = searchParams.toString();
      const response = await api.get<{ requests: MaintenanceRequest[] }>(
        `/api/maintenance${query ? `?${query}` : ""}`
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch maintenance requests");
      }
      return response.data.requests;
    },
  });
}

export function useMaintenanceRequest(id: string) {
  return useQuery({
    queryKey: ["maintenance", id],
    queryFn: async () => {
      const response = await api.get<{ request: MaintenanceRequest }>(
        `/api/maintenance/${id}`
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch maintenance request");
      }
      return response.data.request;
    },
    enabled: !!id,
  });
}

export function useCreateMaintenanceRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateMaintenanceData) => {
      const response = await api.post<{ request: MaintenanceRequest }>(
        "/api/maintenance",
        data
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to create maintenance request");
      }
      return response.data.request;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["maintenance"] });
    },
  });
}

export function useUpdateMaintenanceRequest(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateMaintenanceData) => {
      const response = await api.put<{ request: MaintenanceRequest }>(
        `/api/maintenance/${id}`,
        data
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to update maintenance request");
      }
      return response.data.request;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["maintenance", id] });
      queryClient.invalidateQueries({ queryKey: ["maintenance"] });
    },
  });
}

export function useSubmitMaintenanceRating(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SubmitRatingData) => {
      const response = await api.post<{ request: MaintenanceRequest }>(
        `/api/maintenance/${id}/rating`,
        data
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to submit rating");
      }
      return response.data.request;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["maintenance", id] });
      queryClient.invalidateQueries({ queryKey: ["maintenance"] });
    },
  });
}
