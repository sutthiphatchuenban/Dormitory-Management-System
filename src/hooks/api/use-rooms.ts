import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import type { Room, RoomType, RoomStatus, Tenant, User, Contract, MaintenanceRequest } from "@prisma/client";

interface CreateRoomData {
  roomNumber: string;
  floor: number;
  type: RoomType;
  basePrice: number;
  size?: number;
  amenities?: string[];
  description?: string;
}

interface UpdateRoomData extends Partial<CreateRoomData> {
  status?: RoomStatus;
  images?: string[];
}

interface RoomFilters {
  status?: RoomStatus;
  floor?: number;
  type?: RoomType;
  search?: string;
}

interface RoomWithRelations extends Room {
  tenant?: {
    id: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string | null;
    };
    contract: {
      id: string;
      startDate: Date;
      endDate: Date;
      status: string;
      depositAmount: number;
    } | null;
  } | null;
  maintenanceReqs?: {
    id: string;
    title: string;
    status: string;
    createdAt: Date;
    cost: number | null;
  }[];
}

export function useRooms(filters?: RoomFilters) {
  return useQuery({
    queryKey: [...queryKeys.rooms, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.append("status", filters.status);
      if (filters?.floor) params.append("floor", filters.floor.toString());
      if (filters?.type) params.append("type", filters.type);
      if (filters?.search) params.append("search", filters.search);

      const query = params.toString() ? `?${params.toString()}` : "";
      const response = await api.get<{ rooms: RoomWithRelations[] }>(`/rooms${query}`);
      return response.data?.rooms ?? [];
    },
  });
}

export function useRoom(id: string) {
  return useQuery({
    queryKey: queryKeys.room(id),
    queryFn: async () => {
      const response = await api.get<{ room: RoomWithRelations }>(`/rooms/${id}`);
      return response.data?.room;
    },
    enabled: !!id,
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateRoomData) => {
      const response = await api.post<{ room: Room }>("/rooms", data);
      return response.data?.room;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rooms });
    },
  });
}

export function useUpdateRoom(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateRoomData) => {
      const response = await api.put<{ room: Room }>(`/rooms/${id}`, data);
      return response.data?.room;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rooms });
      queryClient.invalidateQueries({ queryKey: queryKeys.room(id) });
    },
  });
}

export function useDeleteRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/rooms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rooms });
    },
  });
}
