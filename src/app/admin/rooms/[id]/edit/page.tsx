"use client";

import { useParams } from "next/navigation";
import { useRoom } from "@/hooks/api/use-rooms";
import { RoomForm } from "../../room-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditRoomPage() {
  const params = useParams();
  const roomId = params.id as string;
  const { data: room, isLoading } = useRoom(roomId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ไม่พบข้อมูลห้อง</h1>
          <p className="text-muted-foreground">
            ไม่พบห้องที่ต้องการแก้ไข
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          แก้ไขห้อง {room.roomNumber}
        </h1>
        <p className="text-muted-foreground">
          แก้ไขข้อมูลห้องพัก
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>ข้อมูลห้อง</CardTitle>
          <CardDescription>
            แก้ไขข้อมูลห้องพักตามต้องการ
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RoomForm room={room} isEditing />
        </CardContent>
      </Card>
    </div>
  );
}
