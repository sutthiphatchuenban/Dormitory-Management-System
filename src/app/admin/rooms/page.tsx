"use client";

import { useState } from "react";
import Link from "next/link";
import { useRooms } from "@/hooks/api/use-rooms";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Filter, Users, Wrench, CheckCircle } from "lucide-react";
import type { Room, RoomStatus } from "@prisma/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Decimal = any;

const statusColors: Record<RoomStatus, string> = {
  AVAILABLE: "bg-green-500",
  OCCUPIED: "bg-blue-500",
  MAINTENANCE: "bg-yellow-500",
  RESERVED: "bg-purple-500",
};

const statusLabels: Record<RoomStatus, string> = {
  AVAILABLE: "ว่าง",
  OCCUPIED: "ไม่ว่าง",
  MAINTENANCE: "ซ่อมบำรุง",
  RESERVED: "จอง",
};

const typeLabels: Record<string, string> = {
  STANDARD: "มาตรฐาน",
  DELUXE: "ดีลักซ์",
  SUITE: "สวีท",
};

interface RoomCardProps {
  room: {
    id: string;
    roomNumber: string;
    floor: number;
    type: string;
    basePrice: Decimal | number;
    status: RoomStatus;
    size: number | null;
    amenities: string[];
    description: string | null;
    images: string[];
    createdAt: Date;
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
        depositAmount: Decimal | number;
      } | null;
    } | null;
    maintenanceReqs?: {
      id: string;
      title: string;
      status: string;
      createdAt: Date;
      cost: Decimal | number | null;
    }[];
  };
}

function RoomCard({ room }: RoomCardProps) {
  return (
    <Link href={`/admin/rooms/${room.id}`}>
      <Card className="h-full cursor-pointer transition-shadow hover:shadow-md">
        <CardContent className="p-4">
          {/* Room Number & Status */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-2xl font-bold">{room.roomNumber}</h3>
              <p className="text-sm text-muted-foreground">
                ชั้น {room.floor} · {typeLabels[room.type]}
              </p>
            </div>
            <Badge
              variant="secondary"
              className={`${statusColors[room.status]} text-white`}
            >
              {statusLabels[room.status]}
            </Badge>
          </div>

          {/* Price */}
          <div className="mt-4">
            <p className="text-lg font-semibold">
              ฿{Number(room.basePrice).toLocaleString()}
              <span className="text-sm font-normal text-muted-foreground">/เดือน</span>
            </p>
          </div>

          {/* Size & Amenities */}
          <div className="mt-2 flex flex-wrap gap-1">
            {room.size && (
              <Badge variant="outline" className="text-xs">
                {room.size} ตร.ม.
              </Badge>
            )}
            {room.amenities?.slice(0, 3).map((amenity) => (
              <Badge key={amenity} variant="outline" className="text-xs">
                {amenity}
              </Badge>
            ))}
            {room.amenities && room.amenities.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{room.amenities.length - 3}
              </Badge>
            )}
          </div>

          {/* Tenant Info */}
          {room.tenant ? (
            <div className="mt-4 rounded-lg bg-muted p-2">
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">
                  {room.tenant.user.firstName} {room.tenant.user.lastName}
                </span>
              </div>
              {room.tenant.contract && (
                <p className="mt-1 text-xs text-muted-foreground">
                  ถึง {new Date(room.tenant.contract.endDate).toLocaleDateString("th-TH")}
                </p>
              )}
            </div>
          ) : room.status === "MAINTENANCE" ? (
            <div className="mt-4 rounded-lg bg-yellow-50 p-2">
              <div className="flex items-center gap-2 text-sm text-yellow-700">
                <Wrench className="h-4 w-4" />
                <span>อยู่ระหว่างซ่อมบำรุง</span>
              </div>
            </div>
          ) : room.status === "AVAILABLE" ? (
            <div className="mt-4 rounded-lg bg-green-50 p-2">
              <div className="flex items-center gap-2 text-sm text-green-700">
                <CheckCircle className="h-4 w-4" />
                <span>พร้อมให้เช่า</span>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  );
}

export default function RoomsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");
  const [floor, setFloor] = useState<string>("");
  const [type, setType] = useState<string>("");

  const { data: rooms, isLoading } = useRooms({
    search: search || undefined,
    status: (status as RoomStatus) || undefined,
    floor: floor ? parseInt(floor) : undefined,
    type: (type as "STANDARD" | "DELUXE" | "SUITE") || undefined,
  });

  // Group rooms by floor
  const roomsByFloor = rooms?.reduce((acc, room) => {
    const floorNum = room.floor;
    if (!acc[floorNum]) acc[floorNum] = [];
    acc[floorNum].push(room);
    return acc;
  }, {} as Record<number, typeof rooms>);

  const floors = roomsByFloor ? Object.keys(roomsByFloor).sort((a, b) => parseInt(a) - parseInt(b)) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">จัดการห้องพัก</h1>
          <p className="text-muted-foreground">
            ดูและจัดการห้องพักทั้งหมด
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/rooms/new">
            <Plus className="mr-2 h-4 w-4" />
            เพิ่มห้องใหม่
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="ค้นหาห้อง..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={status || "all"} onValueChange={(v) => setStatus(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="สถานะ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ทั้งหมด</SelectItem>
              <SelectItem value="AVAILABLE">ว่าง</SelectItem>
              <SelectItem value="OCCUPIED">ไม่ว่าง</SelectItem>
              <SelectItem value="MAINTENANCE">ซ่อมบำรุง</SelectItem>
              <SelectItem value="RESERVED">จอง</SelectItem>
            </SelectContent>
          </Select>

          <Select value={floor || "all"} onValueChange={(v) => setFloor(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="ชั้น" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ทั้งหมด</SelectItem>
              <SelectItem value="1">ชั้น 1</SelectItem>
              <SelectItem value="2">ชั้น 2</SelectItem>
              <SelectItem value="3">ชั้น 3</SelectItem>
              <SelectItem value="4">ชั้น 4</SelectItem>
              <SelectItem value="5">ชั้น 5</SelectItem>
            </SelectContent>
          </Select>

          <Select value={type || "all"} onValueChange={(v) => setType(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="ประเภท" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ทั้งหมด</SelectItem>
              <SelectItem value="STANDARD">มาตรฐาน</SelectItem>
              <SelectItem value="DELUXE">ดีลักซ์</SelectItem>
              <SelectItem value="SUITE">สวีท</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {isLoading ? "กำลังโหลด..." : `พบ ${rooms?.length || 0} ห้อง`}
        </p>
      </div>

      {/* Rooms Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="mt-2 h-4 w-24" />
                <Skeleton className="mt-4 h-6 w-20" />
                <Skeleton className="mt-2 h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : rooms?.length === 0 ? (
        <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed">
          <div className="text-center">
            <Filter className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-muted-foreground">ไม่พบห้องที่ตรงกับเงื่อนไข</p>
          </div>
        </div>
      ) : search || status || floor || type ? (
        // Filtered view - simple grid
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rooms?.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      ) : (
        // Group by floor view
        <div className="space-y-8">
          {floors.map((floorNum) => (
            <div key={floorNum}>
              <h2 className="mb-4 text-lg font-semibold">ชั้น {floorNum}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {roomsByFloor?.[parseInt(floorNum)]?.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
