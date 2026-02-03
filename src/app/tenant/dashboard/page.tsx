"use client";

import Link from "next/link";
import {
  Home,
  CreditCard,
  Wrench,
  Megaphone,
  Droplets,
  Zap,
  AlertCircle,
  CheckCircle,
  Clock,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useTenantDashboard } from "@/hooks/api/use-tenant-dashboard";
import { formatDate, formatCurrency } from "@/lib/utils";

const invoiceStatusLabels: Record<string, string> = {
  PENDING: "รอชำระ",
  PENDING_VERIFICATION: "รอตรวจสอบ",
  PAID: "ชำระแล้ว",
  REJECTED: "ปฏิเสธ",
  OVERDUE: "ค้างชำระ",
};

const invoiceStatusColors: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  PENDING_VERIFICATION: "bg-blue-100 text-blue-700",
  PAID: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  OVERDUE: "bg-red-100 text-red-700",
};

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

const priorityColors: Record<string, string> = {
  LOW: "bg-gray-100 text-gray-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default function TenantDashboardPage() {
  const { data: dashboard, isLoading } = useTenantDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">ไม่พบข้อมูลผู้เช่า</p>
      </div>
    );
  }

  const { room, contract, currentInvoice, maintenanceRequests, announcements } = dashboard;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">หน้าหลัก</h1>
        <p className="text-muted-foreground">
          ยินดีต้อนรับกลับมา! นี่คือภาพรวมของคุณ
        </p>
      </div>

      {/* Room Info Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Home className="h-5 w-5 text-primary" />
            ข้อมูลห้องพัก
          </CardTitle>
        </CardHeader>
        <CardContent>
          {room ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">ห้อง</span>
                <span className="font-medium text-xl">{room.roomNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">ชั้น</span>
                <span>ชั้น {room.floor}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">ประเภท</span>
                <Badge variant="outline">{room.type}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">ค่าเช่า/เดือน</span>
                <span className="font-medium">{formatCurrency(Number(room.basePrice))}</span>
              </div>
              {room.amenities && room.amenities.length > 0 && (
                <div className="pt-2">
                  <span className="text-muted-foreground text-sm">สิ่งอำนวยความสะดวก</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {room.amenities.map((amenity) => (
                      <Badge key={amenity} variant="secondary" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground">ยังไม่มีห้องพัก</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Invoice */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CreditCard className="h-5 w-5 text-primary" />
              บิลล่าสุด
            </CardTitle>
            <Link href="/tenant/invoices">
              <Button variant="ghost" size="sm">
                ดูทั้งหมด
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {currentInvoice ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">เลขที่บิล</span>
                <span className="font-medium">{currentInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">งวด</span>
                <span>{currentInvoice.month}/{currentInvoice.year}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">สถานะ</span>
                <Badge className={invoiceStatusColors[currentInvoice.status]}>
                  {invoiceStatusLabels[currentInvoice.status]}
                </Badge>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="font-medium">ยอดรวม</span>
                <span className="font-bold text-lg text-primary">
                  {formatCurrency(Number(currentInvoice.totalAmount))}
                </span>
              </div>
              {currentInvoice.status === "PENDING" && (
                <Link href={`/tenant/invoices/${currentInvoice.id}`}>
                  <Button className="w-full mt-2">
                    ชำระเงิน
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-2" />
              <p className="text-muted-foreground">ไม่มีบิลค้างชำระ</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Utility Rates */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Droplets className="h-5 w-5 text-blue-500" />
            อัตราค่าน้ำ/ไฟ
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <Droplets className="h-6 w-6 mx-auto text-blue-500 mb-1" />
              <p className="text-sm text-muted-foreground">ค่าน้ำ</p>
              <p className="font-bold text-lg">{dashboard.config.waterRate} ฿/หน่วย</p>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <Zap className="h-6 w-6 mx-auto text-yellow-500 mb-1" />
              <p className="text-sm text-muted-foreground">ค่าไฟ</p>
              <p className="font-bold text-lg">{dashboard.config.electricRate} ฿/หน่วย</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Maintenance Requests */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Wrench className="h-5 w-5 text-primary" />
              แจ้งซ่อมล่าสุด
            </CardTitle>
            <Link href="/tenant/maintenance">
              <Button variant="ghost" size="sm">
                ดูทั้งหมด
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {maintenanceRequests.length > 0 ? (
            <div className="space-y-3">
              {maintenanceRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{request.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={maintenanceStatusColors[request.status]}>
                        {maintenanceStatusLabels[request.status]}
                      </Badge>
                      <Badge variant="outline" className={priorityColors[request.priority]}>
                        {request.priority}
                      </Badge>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatDate(new Date(request.createdAt))}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground">ไม่มีรายการแจ้งซ่อม</p>
            </div>
          )}
          <Link href="/tenant/maintenance/new">
            <Button variant="outline" className="w-full mt-3">
              <Wrench className="h-4 w-4 mr-2" />
              แจ้งซ่อมใหม่
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Announcements */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Megaphone className="h-5 w-5 text-primary" />
              ประกาศล่าสุด
            </CardTitle>
            <Link href="/tenant/announcements">
              <Button variant="ghost" size="sm">
                ดูทั้งหมด
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {announcements.length > 0 ? (
            <div className="space-y-3">
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className="p-3 border rounded-lg"
                >
                  <div className="flex items-start gap-2">
                    {announcement.isPinned && (
                      <span className="text-primary">📌</span>
                    )}
                    <div className="flex-1">
                      <p className="font-medium">{announcement.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {announcement.content}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline">{announcement.category}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(new Date(announcement.createdAt))}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground">ไม่มีประกาศ</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contract Info */}
      {contract && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              ข้อมูลสัญญา
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">วันเริ่มสัญญา</span>
                <span>{formatDate(new Date(contract.startDate))}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">วันหมดสัญญา</span>
                <span>{formatDate(new Date(contract.endDate))}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">เงินมัดจำ</span>
                <span>{formatCurrency(Number(contract.depositAmount))}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">สถานะ</span>
                <Badge variant={contract.status === "ACTIVE" ? "default" : "secondary"}>
                  {contract.status === "ACTIVE" ? "Active" : contract.status}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
