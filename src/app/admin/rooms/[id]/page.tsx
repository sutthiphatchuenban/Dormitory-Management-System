"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRoom, useDeleteRoom } from "@/hooks/api/use-rooms";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Users,
  Wrench,
  FileText,
  Calendar,
  DollarSign,
  Check,
  Wifi,
  Tv,
  Refrigerator,
  Wind,
  Bath,
  Bed,
} from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  AVAILABLE: "bg-green-500",
  OCCUPIED: "bg-blue-500",
  MAINTENANCE: "bg-yellow-500",
  RESERVED: "bg-purple-500",
};

const statusLabels: Record<string, string> = {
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

const amenityIcons: Record<string, React.ElementType> = {
  AC: Wind,
  TV: Tv,
  Fridge: Refrigerator,
  WiFi: Wifi,
  WaterHeater: Bath,
  Microwave: Tv,
  ExtraBed: Bed,
};

export default function RoomDetailPage() {
  const router = useRouter();
  const params = useParams();
  const roomId = params.id as string;
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { data: room, isLoading } = useRoom(roomId);
  const deleteRoom = useDeleteRoom();

  const handleDelete = async () => {
    try {
      await deleteRoom.mutateAsync(roomId);
      toast.success("ลบห้องสำเร็จ");
      router.push("/admin/rooms");
    } catch {
      toast.error("ไม่สามารถลบห้องได้");
    }
  };

  if (isLoading) {
    return <RoomDetailSkeleton />;
  }

  if (!room) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <p className="text-muted-foreground">ไม่พบห้อง</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/rooms">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              ห้อง {room.roomNumber}
            </h1>
            <p className="text-muted-foreground">
              ชั้น {room.floor} · {typeLabels[room.type]}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/admin/rooms/${roomId}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              แก้ไข
            </Link>
          </Button>
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                ลบ
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>ยืนยันการลบห้อง</DialogTitle>
                <DialogDescription>
                  คุณต้องการลบห้อง {room.roomNumber} ใช่หรือไม่?
                  การดำเนินการนี้ไม่สามารถย้อนกลับได้
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setDeleteDialogOpen(false)}
                >
                  ยกเลิก
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteRoom.isPending}
                >
                  {deleteRoom.isPending ? "กำลังลบ..." : "ลบ"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Room Images */}
          <Card>
            <CardHeader>
              <CardTitle>รูปภาพห้อง</CardTitle>
            </CardHeader>
            <CardContent>
              {room.images && room.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {room.images.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Room ${room.roomNumber}`}
                      className="aspect-video rounded-lg object-cover"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed">
                  <p className="text-muted-foreground">ไม่มีรูปภาพ</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Room Details */}
          <Card>
            <CardHeader>
              <CardTitle>รายละเอียดห้อง</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">สถานะ</p>
                  <Badge
                    className={`mt-1 ${statusColors[room.status]} text-white`}
                  >
                    {statusLabels[room.status]}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">ราคาเช่า</p>
                  <p className="text-lg font-semibold">
                    ฿{Number(room.basePrice).toLocaleString()}/เดือน
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">ขนาด</p>
                  <p className="font-medium">
                    {room.size ? `${room.size} ตร.ม.` : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">ประเภท</p>
                  <p className="font-medium">{typeLabels[room.type]}</p>
                </div>
              </div>

              {room.description && (
                <div>
                  <p className="text-sm text-muted-foreground">รายละเอียด</p>
                  <p className="mt-1">{room.description}</p>
                </div>
              )}

              {room.amenities && room.amenities.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground">สิ่งอำนวยความสะดวก</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {room.amenities.map((amenity) => {
                      const Icon = amenityIcons[amenity] || Check;
                      return (
                        <Badge key={amenity} variant="outline" className="gap-1">
                          <Icon className="h-3 w-3" />
                          {amenity}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Maintenance History */}
          <Card>
            <CardHeader>
              <CardTitle>ประวัติการแจ้งซ่อม</CardTitle>
            </CardHeader>
            <CardContent>
              {room.maintenanceReqs && room.maintenanceReqs.length > 0 ? (
                <div className="space-y-3">
                  {room.maintenanceReqs.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div>
                        <p className="font-medium">{req.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(req.createdAt).toLocaleDateString("th-TH")}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            req.status === "COMPLETED"
                              ? "default"
                              : req.status === "IN_PROGRESS"
                              ? "secondary"
                              : "outline"
                          }
                        >
                          {req.status === "COMPLETED"
                            ? "เสร็จสิ้น"
                            : req.status === "IN_PROGRESS"
                            ? "กำลังซ่อม"
                            : "รอดำเนินการ"}
                        </Badge>
                        {req.cost && (
                          <p className="text-sm text-muted-foreground">
                            ฿{Number(req.cost).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">ไม่มีประวัติการแจ้งซ่อม</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Current Tenant */}
          <Card>
            <CardHeader>
              <CardTitle>ผู้เช่าปัจจุบัน</CardTitle>
            </CardHeader>
            <CardContent>
              {room.tenant ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {room.tenant.user.firstName} {room.tenant.user.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {room.tenant.user.email}
                      </p>
                    </div>
                  </div>

                  {room.tenant.contract && (
                    <div className="space-y-2 rounded-lg bg-muted p-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {new Date(
                            room.tenant.contract.startDate
                          ).toLocaleDateString("th-TH")}{" "}
                          -{" "}
                          {new Date(
                            room.tenant.contract.endDate
                          ).toLocaleDateString("th-TH")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span>
                          เงินประกัน: ฿
                          {Number(room.tenant.contract.depositAmount).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}

                  <Button className="w-full" asChild>
                    <Link href={`/admin/tenants/${room.tenant.id}`}>
                      ดูข้อมูลผู้เช่า
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-muted-foreground">ไม่มีผู้เช่า</p>
                  <Button className="w-full" asChild>
                    <Link href={`/admin/tenants/new?roomId=${roomId}`}>
                      <Users className="mr-2 h-4 w-4" />
                      ลงทะเบียนผู้เช่าใหม่
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>การดำเนินการ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/admin/maintenance/new?roomId=${roomId}`}>
                  <Wrench className="mr-2 h-4 w-4" />
                  แจ้งซ่อม
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/admin/rooms/${roomId}/history`}>
                  <FileText className="mr-2 h-4 w-4" />
                  ประวัติผู้เช่า
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function RoomDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10" />
        <div>
          <Skeleton className="h-9 w-32" />
          <Skeleton className="mt-1 h-5 w-24" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[200px] w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
