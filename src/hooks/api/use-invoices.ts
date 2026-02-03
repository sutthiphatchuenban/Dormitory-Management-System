import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  month: number;
  year: number;
  roomPrice: number;
  waterPrevious: number;
  waterCurrent: number;
  waterUsage: number;
  waterAmount: number;
  electricPrevious: number;
  electricCurrent: number;
  electricUsage: number;
  electricAmount: number;
  additionalFees: number;
  discount: number;
  totalAmount: number;
  status: "PENDING" | "PENDING_VERIFICATION" | "PAID" | "REJECTED" | "OVERDUE";
  dueDate: string;
  paidAt?: string;
  paidAmount?: number;
  paymentMethod?: string;
  slipImageUrl?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  notes?: string;
  tenantId: string;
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
  createdAt: string;
}

export interface CreateInvoiceData {
  tenantId: string;
  month: number;
  year: number;
  waterCurrent: number;
  electricCurrent: number;
  additionalFees?: number;
  discount?: number;
  dueDate: string;
}

export interface UpdateInvoiceData {
  waterCurrent?: number;
  electricCurrent?: number;
  additionalFees?: number;
  discount?: number;
  dueDate?: string;
}

export interface VerifyInvoiceData {
  status: "PAID" | "REJECTED";
  notes?: string;
}

export interface GenerateInvoicePreviewItem {
  tenantId: string;
  tenantName: string;
  roomNumber?: string;
  waterCurrent: number;
  electricCurrent: number;
  estimatedTotal: number;
  hasPreviousReading: boolean;
}

export interface GenerateInvoiceData {
  month: number;
  year: number;
  dueDate: string;
  invoices: {
    tenantId: string;
    waterCurrent: number;
    electricCurrent: number;
  }[];
}

export function useInvoices(params?: {
  month?: number;
  year?: number;
  status?: string;
  tenantId?: string;
}) {
  return useQuery({
    queryKey: ["invoices", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params?.month) searchParams.append("month", params.month.toString());
      if (params?.year) searchParams.append("year", params.year.toString());
      if (params?.status) searchParams.append("status", params.status);
      if (params?.tenantId) searchParams.append("tenantId", params.tenantId);

      const query = searchParams.toString();
      const response = await api.get<{ invoices: Invoice[] }>(
        `/api/invoices${query ? `?${query}` : ""}`
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch invoices");
      }
      return response.data.invoices;
    },
  });
}

export function useInvoice(id: string) {
  return useQuery({
    queryKey: ["invoice", id],
    queryFn: async () => {
      const response = await api.get<{ invoice: Invoice }>(`/api/invoices/${id}`);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch invoice");
      }
      return response.data.invoice;
    },
    enabled: !!id,
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateInvoiceData) => {
      const response = await api.post<{ invoice: Invoice }>("/api/invoices", data);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to create invoice");
      }
      return response.data.invoice;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useUpdateInvoice(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateInvoiceData) => {
      const response = await api.put<{ invoice: Invoice }>(`/api/invoices/${id}`, data);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to update invoice");
      }
      return response.data.invoice;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice", id] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useVerifyInvoice(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: VerifyInvoiceData) => {
      const response = await api.post<{ invoice: Invoice }>(`/api/invoices/${id}/verify`, data);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to verify invoice");
      }
      return response.data.invoice;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice", id] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export interface SubmitPaymentData {
  slipImageUrl: string;
  paidAmount: number;
  paymentMethod?: "CASH" | "BANK_TRANSFER";
  notes?: string;
}

export function useSubmitPayment(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SubmitPaymentData) => {
      const response = await api.post<{ invoice: Invoice; message: string }>(
        `/api/invoices/${id}/payment`,
        data
      );
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to submit payment");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice", id] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useInvoicePreview(month: number, year: number) {
  return useQuery({
    queryKey: ["invoicePreview", month, year],
    queryFn: async () => {
      const response = await api.get<{
        preview: GenerateInvoicePreviewItem[];
        totalInvoices: number;
        totalAmount: number;
        missingMeters: number;
      }>(`/api/invoices/generate?month=${month}&year=${year}`);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch preview");
      }
      return response.data;
    },
    enabled: !!month && !!year,
  });
}

export function useGenerateInvoices() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: GenerateInvoiceData) => {
      const response = await api.post<{
        generated: number;
        invoices: Invoice[];
      }>("/api/invoices/generate", data);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to generate invoices");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}
