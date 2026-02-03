"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Wrench,
  ChevronLeft,
  Clock,
  AlertCircle,
  CheckCircle,
  Star,
  MessageSquare,
  Calendar,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useMaintenanceRequest } from "@/hooks/api/use-maintenance";
import { formatDate, formatDateLong } from "@/lib/utils";

const maintenanceStatusLabels: Record<string, string> = {
  PENDING: "รอดำเนินการ",
  APPROVED: "อนุมัติแล้ว",
  IN_PROGRESS: "กำลังซ่อม",
  COMPLETED: "เสร็จสิ้น",
  CANCELLED: "ยกเลิก",
};

const maintenanceStatusColors: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-purple-100 text-purple-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

const priorityLabels: Record<string, string> = {
  LOW: "ต่ำ",
  MEDIUM: "ปานกลาง",
  HIGH: "สูง",
  URGENT: "ด่วน",
};

const priorityColors: Record<string, string> = {
  LOW: "bg-gray-100 text-gray-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

const categoryLabels: Record<string, string> = {
  PLUMBING: "ประปา",
  ELECTRICAL: "ไฟฟ้า",
  APPLIANCE: "เครื่องใช้ไฟฟ้า",
  FURNITURE: "เฟอร์นิเจอร์",
  STRUCTURAL: "โครงสร้าง",
  CLEANING: "ทำความสะอาด",
  OTHER: "อื่นๆ",
};

export default function MaintenanceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: request, isLoading } = useMaintenanceRequest(id);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-8 w-48" />
        </div>
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/tenant/maintenance">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">ไม่พบข้อมูล</h1>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">ไม่พบคำขอซ่อมบำรุงนี้</p>
            <Button className="mt-4" asChild>
              <Link href="/tenant/maintenance">กลับไปหน้ารายการ</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canRate = request.status === "COMPLETED" && !request.rating;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/tenant/maintenance">
            <ChevronLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">รายละเอียดการแจ้งซ่อม</h1>
          <p className="text-sm text-muted-foreground">
            เลขที่: {request.id.slice(0, 8).toUpperCase()}
          </p>
        </div>
        {canRate && (
          <Button asChild>
            <Link href={`/tenant/maintenance/${id}/rate`}>
              <Star className="h-4 w-4 mr-2" />
              ให้คะแนน
            </Link>
          </Button>
        )}
      </div>

      {/* Status Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-full">
                <Wrench className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">สถานะ</p>
                <Badge className={maintenanceStatusColors[request.status]}>
                  {maintenanceStatusLabels[request.status]}
                </Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge className={priorityColors[request.priority]}>
                ความสำคัญ: {priorityLabels[request.priority]}
              </Badge>
              <Badge variant="outline">
                {categoryLabels[request.category]}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            รายละเอียด
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              หัวข้อ
            </label>
            <p className="font-medium">{request.title}</p>
          </div>
          <Separator />
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              รายละเอียด
            </label>
            <p className="text-sm">{request.description}</p>
          </div>
          {request.images && request.images.length > 0 && (
            <>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  รูปภาพ
                </label>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {request.images.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`รูปที่ ${index + 1}`}
                      className="w-24 h-24 object-cover rounded-lg border"
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            ประวัติ
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-blue-100 rounded-full">
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="font-medium">แจ้งซ่อม</p>
              <p className="text-sm text-muted-foreground">
                {formatDateLong(new Date(request.createdAt))}
              </p>
            </div>
          </div>
          {request.assignedStaff && (
            <div className="flex items-start gap-4">
              <div className="p-2 bg-purple-100 rounded-full">
                <User className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <p className="font-medium">มอบหมายให้</p>
                <p className="text-sm text-muted-foreground">
                  {request.assignedStaff.user.firstName} {request.assignedStaff.user.lastName}
                </p>
              </div>
            </div>
          )}
          {request.completedAt && (
            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-100 rounded-full">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="font-medium">เสร็จสิ้น</p>
                <p className="text-sm text-muted-foreground">
                  {formatDateLong(new Date(request.completedAt))}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rating (if exists) */}
      {request.rating && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              คะแนนที่ให้
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${
                    i < request.rating!
                      ? "text-yellow-500 fill-yellow-500"
                      : "text-gray-300"
                  }`}
                />
              ))}
              <span className="ml-2 text-sm text-muted-foreground">
                ({request.rating}/5)
              </span>
            </div>
            {request.feedback && (
              <p className="mt-3 text-sm text-muted-foreground">
                "{request.feedback}"
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
