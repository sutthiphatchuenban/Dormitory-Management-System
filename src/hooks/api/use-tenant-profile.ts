import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface UpdateTenantProfileData {
  phone?: string | null;
  emergencyContact?: string | null;
  emergencyPhone?: string | null;
}

export function useUpdateTenantProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateTenantProfileData) => {
      const response = await api.put<{ tenant: any }>("/api/tenant/profile", data);
      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to update profile");
      }
      return response.data.tenant;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant-dashboard"] });
    },
  });
}
