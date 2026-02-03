import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Contract {
  id: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  depositAmount: number;
  status: "ACTIVE" | "EXPIRED" | "TERMINATED";
  documentUrl?: string;
  createdAt: string;
  tenant?: {
    id: string;
    user: {
      firstName: string;
      lastName: string;
    };
    room?: {
      roomNumber: string;
    };
  };
}

export interface UpdateContractData {
  startDate?: string;
  endDate?: string;
  depositAmount?: number;
  documentUrl?: string;
  status?: "ACTIVE" | "EXPIRED" | "TERMINATED";
}

export function useContract(tenantId: string) {
  return useQuery({
    queryKey: ["contract", tenantId],
    queryFn: async () => {
      const response = await api.get<{ contract: Contract }>(
        `/api/tenants/${tenantId}/contract`
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch contract");
      }
      return response.data.contract;
    },
    enabled: !!tenantId,
  });
}

export function useUpdateContract(tenantId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateContractData) => {
      const response = await api.put<{ contract: Contract }>(
        `/api/tenants/${tenantId}/contract`,
        data
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to update contract");
      }
      return response.data.contract;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", tenantId] });
      queryClient.invalidateQueries({ queryKey: ["tenant", tenantId] });
    },
  });
}
