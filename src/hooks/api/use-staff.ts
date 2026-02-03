import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Staff {
  id: string;
  userId: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    avatar?: string;
  };
  position: string;
  department?: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateStaffData {
  user: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  };
  position: string;
  department?: string;
}

export interface UpdateStaffData {
  position?: string;
  department?: string;
  isActive?: boolean;
}

export function useStaff() {
  return useQuery({
    queryKey: ["staff"],
    queryFn: async () => {
      const response = await api.get<{ staff: Staff[] }>("/api/staff");
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch staff");
      }
      return response.data.staff;
    },
  });
}

export function useStaffMember(id: string) {
  return useQuery({
    queryKey: ["staff", id],
    queryFn: async () => {
      const response = await api.get<{ staff: Staff }>(`/api/staff/${id}`);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch staff member");
      }
      return response.data.staff;
    },
    enabled: !!id,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateStaffData) => {
      const response = await api.post<{ staff: Staff; user: any }>(
        "/api/staff",
        data
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to create staff");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
  });
}

export function useUpdateStaff(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateStaffData) => {
      const response = await api.put<{ staff: Staff }>(`/api/staff/${id}`, data);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to update staff");
      }
      return response.data.staff;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff", id] });
      queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
  });
}

export function useDeactivateStaff(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.delete<{ message: string }>(`/api/staff/${id}`);
      if (!response.success) {
        throw new Error(response.error || "Failed to deactivate staff");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff", id] });
      queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
  });
}
