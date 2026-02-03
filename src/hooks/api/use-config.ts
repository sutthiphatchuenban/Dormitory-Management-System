import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface DormitoryConfig {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  logoUrl: string | null;
  waterRate: number;
  electricRate: number;
  bankName: string | null;
  accountNumber: string | null;
  accountName: string | null;
  updatedAt: string;
  updatedBy: string | null;
}

export interface UpdateConfigData {
  name?: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  logoUrl?: string | null;
  waterRate?: number;
  electricRate?: number;
  bankName?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
}

export function useConfig() {
  return useQuery({
    queryKey: ["config"],
    queryFn: async () => {
      const response = await api.get<{ config: DormitoryConfig }>("/api/config");
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch config");
      }
      return response.data.config;
    },
  });
}

export function useUpdateConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateConfigData) => {
      const response = await api.put<{ config: DormitoryConfig }>("/api/config", data);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to update config");
      }
      return response.data.config;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["config"] });
    },
  });
}
