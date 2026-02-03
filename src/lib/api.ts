import { toast } from "sonner";

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// API Error class
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Base API client
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith("http") || endpoint.startsWith("/api/")
    ? endpoint
    : `/api${endpoint}`;

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Add auth token if available
  // Note: NextAuth handles cookies automatically

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    // Parse response
    let data: ApiResponse<T>;
    const contentType = response.headers.get("content-type");

    if (contentType?.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { success: response.ok, data: text as T };
    }

    // Handle errors
    if (!response.ok) {
      const errorMessage = data.error || data.message || `HTTP ${response.status}`;
      throw new ApiError(errorMessage, response.status);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network or other errors
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new ApiError(message, 0);
  }
}

// HTTP methods
export const api = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    fetchApi<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, body: unknown, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    }),

  put: <T>(endpoint: string, body: unknown, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
    }),

  patch: <T>(endpoint: string, body: unknown, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  delete: <T>(endpoint: string, options?: RequestInit) =>
    fetchApi<T>(endpoint, { ...options, method: "DELETE" }),
};

// Error handler for React Query
export function handleApiError(error: unknown): string {
  let message = "เกิดข้อผิดพลาด";

  if (error instanceof ApiError) {
    message = error.message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  // Show toast notification
  toast.error(message);

  return message;
}

// Query keys for React Query
export const queryKeys = {
  // Dashboard
  dashboard: ["dashboard"] as const,

  // Rooms
  rooms: ["rooms"] as const,
  room: (id: string) => [...queryKeys.rooms, id] as const,
  roomHistory: (id: string) => [...queryKeys.rooms, id, "history"] as const,

  // Tenants
  tenants: ["tenants"] as const,
  tenant: (id: string) => [...queryKeys.tenants, id] as const,
  tenantContract: (id: string) => [...queryKeys.tenants, id, "contract"] as const,

  // Invoices
  invoices: ["invoices"] as const,
  invoice: (id: string) => [...queryKeys.invoices, id] as const,

  // Maintenance
  maintenance: ["maintenance"] as const,
  maintenanceRequest: (id: string) => [...queryKeys.maintenance, id] as const,

  // Staff
  staff: ["staff"] as const,
  staffMember: (id: string) => [...queryKeys.staff, id] as const,

  // Announcements
  announcements: ["announcements"] as const,

  // Config
  config: ["config"] as const,

  // Reports
  reports: {
    revenue: ["reports", "revenue"] as const,
    occupancy: ["reports", "occupancy"] as const,
    utilities: ["reports", "utilities"] as const,
  },
};
