import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Invoice } from "./use-invoices";

export function useTenantInvoices(params?: { status?: string; year?: number }) {
  return useQuery({
    queryKey: ["tenant-invoices", params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (params?.status) queryParams.append("status", params.status);
      if (params?.year) queryParams.append("year", params.year.toString());

      const url = `/api/tenant/invoices${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
      const response = await api.get<{ invoices: Invoice[] }>(url);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch invoices");
      }
      return response.data.invoices;
    },
  });
}
