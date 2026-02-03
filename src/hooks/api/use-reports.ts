import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface RevenueReport {
  period: {
    start: string;
    end: string;
  };
  summary: {
    totalRevenue: number;
    totalPaid: number;
    totalPending: number;
    totalOverdue: number;
  };
  byRoom: {
    roomNumber: string;
    revenue: number;
    paid: number;
  }[];
  daily: {
    date: string;
    amount: number;
  }[];
  invoices: {
    id: string;
    invoiceNumber: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    roomNumber?: string;
  }[];
}

export interface OccupancyReport {
  totalRooms: number;
  available: number;
  occupied: number;
  maintenance: number;
  reserved: number;
  occupancyRate: number;
  byFloor: {
    floor: number;
    total: number;
    occupied: number;
  }[];
  byType: {
    type: string;
    total: number;
    occupied: number;
  }[];
  expiringSoon: number;
}

export interface UtilitiesReport {
  month: number;
  year: number;
  water: {
    totalUsage: number;
    totalAmount: number;
    averagePerRoom: number;
    highestUsage: { roomNumber: string; usage: number };
    rate: number;
  };
  electric: {
    totalUsage: number;
    totalAmount: number;
    averagePerRoom: number;
    highestUsage: { roomNumber: string; usage: number };
    rate: number;
  };
  byRoom: {
    roomNumber: string;
    waterUsage: number;
    waterAmount: number;
    electricUsage: number;
    electricAmount: number;
  }[];
}

export function useRevenueReport(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ["reports", "revenue", startDate, endDate],
    queryFn: async () => {
      const response = await api.get<RevenueReport>(
        `/api/reports/revenue?startDate=${startDate}&endDate=${endDate}`
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch revenue report");
      }
      return response.data;
    },
    enabled: !!startDate && !!endDate,
  });
}

export function useOccupancyReport() {
  return useQuery({
    queryKey: ["reports", "occupancy"],
    queryFn: async () => {
      const response = await api.get<OccupancyReport>("/api/reports/occupancy");
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch occupancy report");
      }
      return response.data;
    },
  });
}

export function useUtilitiesReport(month: number, year: number) {
  return useQuery({
    queryKey: ["reports", "utilities", month, year],
    queryFn: async () => {
      const response = await api.get<UtilitiesReport>(
        `/api/reports/utilities?month=${month}&year=${year}`
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch utilities report");
      }
      return response.data;
    },
    enabled: !!month && !!year,
  });
}
