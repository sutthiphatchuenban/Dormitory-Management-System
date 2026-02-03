"use client";

import Link from "next/link";
import { Wrench, Plus, AlertCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useMaintenanceRequests } from "@/hooks/api/use-maintenance";
import { formatDate } from "@/lib/utils";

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

export default function TenantMaintenancePage() {
  const { data: requests, isLoading } = useMaintenanceRequests();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">แจ้งซ่อม</h1>
          <p className="text-muted-foreground">รายการแจ้งซ่อมของคุณ</p>
        </div>
        <Link href="/tenant/maintenance/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            แจ้งซ่อมใหม่
          </Button>
        </Link>
      </div>

      {/* Requests List */}
      {requests && requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map((request) => (
            <Link key={request.id} href={`/tenant/maintenance/${request.id}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{request.title}</span>
                        <Badge className={maintenanceStatusColors[request.status]}>
                          {maintenanceStatusLabels[request.status]}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {categoryLabels[request.category]}
                        </Badge>
                        <Badge variant="outline" className={priorityColors[request.priority]}>
                          {priorityLabels[request.priority]}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {request.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        แจ้งเมื่อ: {formatDate(new Date(request.createdAt))}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Wrench className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">ไม่มีรายการแจ้งซ่อม</p>
            <Link href="/tenant/maintenance/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                แจ้งซ่อมใหม่
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
