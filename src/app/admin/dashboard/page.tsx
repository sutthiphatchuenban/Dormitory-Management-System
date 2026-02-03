"use client";

import { useDashboardStats } from "@/hooks/api/use-dashboard";
import { KPICard } from "@/components/admin/kpi-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  Users,
  CreditCard,
  Wrench,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
} from "lucide-react";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!stats) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <p className="text-muted-foreground">ไม่สามารถโหลดข้อมูลได้</p>
      </div>
    );
  }

  const { rooms, tenants, invoices, maintenance } = stats;

  // Calculate occupancy rate
  const occupancyRate = rooms.total > 0
    ? Math.round((rooms.occupied / rooms.total) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">แดชบอร์ด</h1>
        <p className="text-muted-foreground">
          ภาพรวมระบบจัดการหอพัก
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="ห้องทั้งหมด"
          value={rooms.total}
          subtitle={`${rooms.occupied} ห้องไม่ว่าง · ${rooms.available} ห้องว่าง`}
          icon={Building2}
        />
        <KPICard
          title="ผู้เช่าปัจจุบัน"
          value={tenants.active}
          subtitle={`${tenants.expiringSoon} สัญญาใกล้หมด`}
          icon={Users}
        />
        <KPICard
          title="รายได้เดือนนี้"
          value={formatCurrency(invoices.thisMonth.paid)}
          subtitle={`รอรับอีก ${formatCurrency(invoices.thisMonth.pending)}`}
          icon={CreditCard}
          trend={{ value: 5, isPositive: true }}
        />
        <KPICard
          title="แจ้งซ่อมรอดำเนินการ"
          value={maintenance.pending}
          subtitle={`${maintenance.inProgress} กำลังซ่อม`}
          icon={Wrench}
        />
      </div>

      {/* Second Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="อัตราการเข้าพัก"
          value={`${occupancyRate}%`}
          subtitle={`${rooms.occupied} จาก ${rooms.total} ห้อง`}
          icon={TrendingUp}
        />
        <KPICard
          title="ห้องซ่อมบำรุง"
          value={rooms.maintenance}
          subtitle="ไม่สามารถเข้าพักได้"
          icon={TrendingDown}
        />
        <KPICard
          title="บิลรอชำระ"
          value={invoices.pendingCount}
          subtitle="รายการ"
          icon={Clock}
        />
        <KPICard
          title="ซ่อมเสร็จเดือนนี้"
          value={maintenance.completedThisMonth}
          subtitle="งาน"
          icon={CheckCircle}
        />
      </div>

      {/* Charts & Widgets */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Occupancy Chart Placeholder */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>สถิติการเข้าพัก (12 เดือน)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed">
              <p className="text-muted-foreground">กราฟแสดงสถิติการเข้าพัก</p>
            </div>
          </CardContent>
        </Card>

        {/* Recent Invoices */}
        <Card>
          <CardHeader>
            <CardTitle>ใบแจ้งหนี้ล่าสุด</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="font-medium">INV-2025-02-001</p>
                  <p className="text-sm text-muted-foreground">ห้อง 101</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">฿4,878</p>
                  <p className="text-xs text-yellow-600">รอชำระ</p>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="font-medium">INV-2025-02-002</p>
                  <p className="text-sm text-muted-foreground">ห้อง 102</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">฿4,350</p>
                  <p className="text-xs text-blue-600">รอตรวจสอบ</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Maintenance Requests */}
        <Card>
          <CardHeader>
            <CardTitle>แจ้งซ่อมล่าสุด</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg border p-3">
                <div className="rounded-full bg-red-100 p-2">
                  <Wrench className="h-4 w-4 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">แอร์ไม่เย็น</p>
                  <p className="text-sm text-muted-foreground">
                    ห้อง 101 · สมชาย ใจดี · 2 ชั่วโมงที่แล้ว
                  </p>
                  <span className="mt-1 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                    HIGH
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-lg border p-3">
                <div className="rounded-full bg-yellow-100 p-2">
                  <Wrench className="h-4 w-4 text-yellow-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">น้ำรั่ว</p>
                  <p className="text-sm text-muted-foreground">
                    ห้อง 205 · สมหญิง รักเรียน · 5 ชั่วโมงที่แล้ว
                  </p>
                  <span className="mt-1 inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                    MEDIUM
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Announcements */}
        <Card>
          <CardHeader>
            <CardTitle>ประกาศล่าสุด</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                    PAYMENT
                  </span>
                  <span className="text-xs text-muted-foreground">1 ก.พ. 2025</span>
                </div>
                <p className="mt-1 font-medium">กำหนดการจ่ายค่าเช่า</p>
                <p className="text-sm text-muted-foreground">
                  กรุณาชำระค่าเช่าภายในวันที่ 5 ของทุกเดือน
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                    MAINTENANCE
                  </span>
                  <span className="text-xs text-muted-foreground">1 ก.พ. 2025</span>
                </div>
                <p className="mt-1 font-medium">แจ้งงานซ่อมบำรุงระบบไฟฟ้า</p>
                <p className="text-sm text-muted-foreground">
                  วันที่ 10 ก.พ. ตัดไฟชั่วคราว 9:00-12:00
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-9 w-32" />
        <Skeleton className="mt-1 h-5 w-48" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-5 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="mt-2 h-4 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
