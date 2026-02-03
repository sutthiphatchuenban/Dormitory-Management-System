import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";
import type { Invoice } from "./use-invoices";
import type { MaintenanceRequest } from "./use-maintenance";
import type { Announcement } from "./use-announcements";

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  type: string;
  size: number | null;
  basePrice: number;
  status: string;
  amenities: string[];
  description: string | null;
  images: string[];
}

export interface Contract {
  id: string;
  startDate: string;
  endDate: string;
  depositAmount: number;
  status: string;
  documentUrl: string | null;
}

export interface TenantDashboardData {
  tenant: {
    id: string;
    idCardNumber: string | null;
    emergencyContact: string | null;
    emergencyPhone: string | null;
  };
  room: Room | null;
  contract: Contract | null;
  currentInvoice: Invoice | null;
  config: {
    waterRate: number;
    electricRate: number;
    bankName: string | null;
    accountNumber: string | null;
    accountName: string | null;
  };
  maintenanceRequests: MaintenanceRequest[];
  announcements: Announcement[];
}

export function useTenantDashboard() {
  const { data: session, status } = useSession();
  const isTenant = session?.user?.role === "TENANT";

  return useQuery({
    queryKey: ["tenant-dashboard"],
    queryFn: async () => {
      const response = await api.get<TenantDashboardData>("/tenant/dashboard");
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch dashboard data");
      }
      return response.data;
    },
    enabled: status === "authenticated" && isTenant,
  });
}
