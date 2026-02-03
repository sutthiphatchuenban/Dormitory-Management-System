import { useQuery } from "@tanstack/react-query";
import { api, queryKeys, handleApiError } from "@/lib/api";

interface DashboardStats {
  rooms: {
    total: number;
    available: number;
    occupied: number;
    maintenance: number;
  };
  tenants: {
    total: number;
    active: number;
    expiringSoon: number;
  };
  invoices: {
    thisMonth: {
      total: number;
      paid: number;
      pending: number;
      overdue: number;
    };
    pendingCount: number;
  };
  maintenance: {
    pending: number;
    inProgress: number;
    completedThisMonth: number;
  };
}

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: async () => {
      const response = await api.get<DashboardStats>("/dashboard/stats");
      return response.data;
    },
  });
}
