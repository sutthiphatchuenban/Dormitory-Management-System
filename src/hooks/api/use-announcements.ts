import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type AnnouncementCategory = "GENERAL" | "MAINTENANCE" | "PAYMENT" | "EVENT" | "EMERGENCY";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: Priority;
  isPinned: boolean;
  createdBy: string;
  createdAt: string;
  expiresAt?: string;
}

export interface CreateAnnouncementData {
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: Priority;
  isPinned?: boolean;
  expiresAt?: string;
}

export interface UpdateAnnouncementData {
  title?: string;
  content?: string;
  category?: AnnouncementCategory;
  priority?: Priority;
  isPinned?: boolean;
  expiresAt?: string | null;
}

export function useAnnouncements() {
  return useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const response = await api.get<{ announcements: Announcement[] }>("/api/announcements");
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch announcements");
      }
      return response.data.announcements;
    },
  });
}

export function useAnnouncement(id: string) {
  return useQuery({
    queryKey: ["announcements", id],
    queryFn: async () => {
      const response = await api.get<{ announcement: Announcement }>(`/api/announcements/${id}`);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch announcement");
      }
      return response.data.announcement;
    },
    enabled: !!id,
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAnnouncementData) => {
      const response = await api.post<{ announcement: Announcement }>(
        "/api/announcements",
        data
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to create announcement");
      }
      return response.data.announcement;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    },
  });
}

export function useUpdateAnnouncement(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateAnnouncementData) => {
      const response = await api.put<{ announcement: Announcement }>(`/api/announcements/${id}`, data);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to update announcement");
      }
      return response.data.announcement;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements", id] });
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    },
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete<{ message: string }>(`/api/announcements/${id}`);
      if (!response.success) {
        throw new Error(response.error || "Failed to delete announcement");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    },
  });
}
