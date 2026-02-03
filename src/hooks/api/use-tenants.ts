import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Tenant {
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
  roomId?: string;
  room?: {
    id: string;
    roomNumber: string;
    floor: number;
    basePrice: number;
  };
  idCardNumber?: string;
  idCardImage?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  contract?: {
    id: string;
    startDate: string;
    endDate: string;
    status: "ACTIVE" | "EXPIRED" | "TERMINATED";
    depositAmount: number;
  };
  invoices?: {
    id: string;
    invoiceNumber: string;
    month: number;
    year: number;
    totalAmount: number;
    status: string;
    dueDate: string;
  }[];
  createdAt: string;
}

export interface CreateTenantData {
  user: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  };
  idCardNumber?: string;
  idCardImage?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  roomId: string;
  contract: {
    startDate: string;
    endDate: string;
    depositAmount: number;
  };
}

export interface UpdateTenantData {
  idCardNumber?: string;
  idCardImage?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

export interface CheckOutData {
  checkOutDate: string;
  returnDeposit: number;
  deductionReason?: string;
  notes?: string;
}

export function useTenants(params?: {
  status?: string;
  roomId?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ["tenants", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params?.status) searchParams.append("status", params.status);
      if (params?.roomId) searchParams.append("roomId", params.roomId);
      if (params?.search) searchParams.append("search", params.search);

      const query = searchParams.toString();
      const response = await api.get<{ tenants: Tenant[] }>(
        `/api/tenants${query ? `?${query}` : ""}`
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch tenants");
      }
      return response.data.tenants;
    },
  });
}

export function useTenant(id: string) {
  return useQuery({
    queryKey: ["tenant", id],
    queryFn: async () => {
      const response = await api.get<{ tenant: Tenant }>(`/api/tenants/${id}`);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch tenant");
      }
      return response.data.tenant;
    },
    enabled: !!id,
  });
}

export function useCreateTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTenantData) => {
      const { data: response } = await api.post<{
        tenant: Tenant;
        user: any;
        contract: any;
      }>("/api/tenants", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useUpdateTenant(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateTenantData) => {
      const response = await api.put<{ tenant: Tenant }>(
        `/api/tenants/${id}`,
        data
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to update tenant");
      }
      return response.data.tenant;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant", id] });
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
    },
  });
}

export function useCheckOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CheckOutData }) => {
      const { data: response } = await api.post<{
        tenant: Tenant;
        room: any;
        contract: any;
      }>(`/api/tenants/${id}/check-out`, data);
      return response;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tenant", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["tenants"] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}
