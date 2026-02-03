"use client";

import { useState } from "react";
import {
  useRevenueReport,
  useOccupancyReport,
  useUtilitiesReport,
} from "@/hooks/api/use-reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  BarChart3,
  Home,
  Zap,
  Droplets,
  Download,
  Calendar,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("revenue");

  // Revenue filter
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(1);
    return date.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  // Utilities filter
  const [utilitiesMonth, setUtilitiesMonth] = useState(
    (new Date().getMonth() + 1).toString()
  );
  const [utilitiesYear, setUtilitiesYear] = useState(
    new Date().getFullYear().toString()
  );

  const { data: revenueReport, isLoading: isLoadingRevenue } = useRevenueReport(
    startDate,
    endDate
  );
  const { data: occupancyReport, isLoading: isLoadingOccupancy } =
    useOccupancyReport();
  const { data: utilitiesReport, isLoading: isLoadingUtilities } =
    useUtilitiesReport(parseInt(utilitiesMonth), parseInt(utilitiesYear));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">รายงานและสถิติ</h1>
        <p className="text-gray-500 mt-1">
          ดูรายงานรายรับ-รายจ่าย สถิติการเข้าพัก และการใช้น้ำไฟ
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="revenue" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            รายรับ-รายจ่าย
          </TabsTrigger>
          <TabsTrigger value="occupancy" className="flex items-center gap-2">
            <Home className="w-4 h-4" />
            การเข้าพัก
          </TabsTrigger>
          <TabsTrigger value="utilities" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            ค่าน้ำไฟ
          </TabsTrigger>
        </TabsList>

        {/* Revenue Report */}
        <TabsContent value="revenue" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">จาก</span>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-40"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">ถึง</span>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-40"
                  />
                </div>
                <Button
                  variant="outline"
                  className="ml-auto"
                  onClick={() => {
                    const url = `/api/reports/export?type=revenue&startDate=${startDate}&endDate=${endDate}`;
                    window.open(url, "_blank");
                  }}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardContent>
          </Card>

          {isLoadingRevenue ? (
            <div className="space-y-4">
              <Skeleton className="h-32" />
              <Skeleton className="h-64" />
            </div>
          ) : revenueReport ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">รายรับทั้งหมด</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(revenueReport.summary.totalRevenue)}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">รับแล้ว</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(revenueReport.summary.totalPaid)}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">รอรับ</p>
                    <p className="text-2xl font-bold text-amber-500">
                      {formatCurrency(revenueReport.summary.totalPending)}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">ค้างชำระ</p>
                    <p className="text-2xl font-bold text-red-500">
                      {formatCurrency(revenueReport.summary.totalOverdue)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Daily Revenue Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>รายรับรายวัน</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={revenueReport.daily}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(value) =>
                            new Date(value).getDate().toString()
                          }
                        />
                        <YAxis
                          tickFormatter={(value) =>
                            `฿${(value / 1000).toFixed(0)}k`
                          }
                        />
                        <Tooltip
                          formatter={(value) =>
                            typeof value === 'number' ? formatCurrency(value) : value
                          }
                          labelFormatter={(label) =>
                            formatDate(new Date(label as string))
                          }
                        />
                        <Bar
                          dataKey="amount"
                          fill="#3b82f6"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* By Room Table */}
              <Card>
                <CardHeader>
                  <CardTitle>รายรับแยกตามห้อง</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">ห้อง</th>
                          <th className="text-right py-2">รายรับรวม</th>
                          <th className="text-right py-2">รับแล้ว</th>
                          <th className="text-right py-2">% รับแล้ว</th>
                        </tr>
                      </thead>
                      <tbody>
                        {revenueReport.byRoom.map((room) => (
                          <tr key={room.roomNumber} className="border-b">
                            <td className="py-2">{room.roomNumber}</td>
                            <td className="text-right">
                              {formatCurrency(room.revenue)}
                            </td>
                            <td className="text-right">
                              {formatCurrency(room.paid)}
                            </td>
                            <td className="text-right">
                              {room.revenue > 0
                                ? Math.round((room.paid / room.revenue) * 100)
                                : 0}
                              %
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </TabsContent>

        {/* Occupancy Report */}
        <TabsContent value="occupancy" className="space-y-6">
          {isLoadingOccupancy ? (
            <div className="space-y-4">
              <Skeleton className="h-32" />
              <Skeleton className="h-64" />
            </div>
          ) : occupancyReport ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">ห้องทั้งหมด</p>
                    <p className="text-2xl font-bold">
                      {occupancyReport.totalRooms}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">ไม่ว่าง</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {occupancyReport.occupied} (
                      {occupancyReport.occupancyRate}%)
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">ว่าง</p>
                    <p className="text-2xl font-bold text-green-600">
                      {occupancyReport.available}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">ซ่อมบำรุง</p>
                    <p className="text-2xl font-bold text-amber-500">
                      {occupancyReport.maintenance}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* By Floor */}
                <Card>
                  <CardHeader>
                    <CardTitle>แยกตามชั้น</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {occupancyReport.byFloor.map((floor) => (
                        <div
                          key={floor.floor}
                          className="flex items-center justify-between"
                        >
                          <span>ชั้น {floor.floor}</span>
                          <div className="flex items-center gap-4">
                            <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500"
                                style={{
                                  width: `${
                                    floor.total > 0
                                      ? (floor.occupied / floor.total) * 100
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                            <span className="text-sm text-gray-500 w-20 text-right">
                              {floor.occupied}/{floor.total}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* By Type */}
                <Card>
                  <CardHeader>
                    <CardTitle>แยกตามประเภท</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={occupancyReport.byType}
                            dataKey="occupied"
                            nameKey="type"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                          >
                            {occupancyReport.byType.map((_, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Expiring Soon Alert */}
              {occupancyReport.expiringSoon > 0 && (
                <Card className="border-amber-200 bg-amber-50">
                  <CardContent className="p-4">
                    <p className="text-amber-800">
                      มี {occupancyReport.expiringSoon} สัญญาที่จะหมดอายุภายใน 30 วัน
                    </p>
                  </CardContent>
                </Card>
              )}
            </>
          ) : null}
        </TabsContent>

        {/* Utilities Report */}
        <TabsContent value="utilities" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <Select value={utilitiesMonth} onValueChange={setUtilitiesMonth}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="เดือน" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => (
                      <SelectItem key={i + 1} value={(i + 1).toString()}>
                        {new Date(2024, i, 1).toLocaleString("th-TH", {
                          month: "long",
                        })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={utilitiesYear} onValueChange={setUtilitiesYear}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="ปี" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 5 }, (_, i) => {
                      const y = new Date().getFullYear() - 2 + i;
                      return (
                        <SelectItem key={y} value={y.toString()}>
                          {y}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  className="ml-auto"
                  onClick={() => {
                    const url = `/api/reports/export?type=utilities&month=${utilitiesMonth}&year=${utilitiesYear}`;
                    window.open(url, "_blank");
                  }}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardContent>
          </Card>

          {isLoadingUtilities ? (
            <div className="space-y-4">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          ) : utilitiesReport ? (
            <>
              {/* Water Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-blue-500" />
                    ค่าน้ำประปา
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">ใช้รวม</p>
                      <p className="text-xl font-bold">
                        {utilitiesReport.water.totalUsage.toFixed(1)} หน่วย
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">เป็นเงิน</p>
                      <p className="text-xl font-bold">
                        {formatCurrency(utilitiesReport.water.totalAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">เฉลี่ย/ห้อง</p>
                      <p className="text-xl font-bold">
                        {utilitiesReport.water.averagePerRoom.toFixed(1)} หน่วย
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">ใช้มากสุด</p>
                      <p className="text-xl font-bold">
                        {utilitiesReport.water.highestUsage.roomNumber} (
                        {utilitiesReport.water.highestUsage.usage} หน่วย)
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Electric Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    ค่าไฟฟ้า
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">ใช้รวม</p>
                      <p className="text-xl font-bold">
                        {utilitiesReport.electric.totalUsage.toFixed(1)} หน่วย
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">เป็นเงิน</p>
                      <p className="text-xl font-bold">
                        {formatCurrency(utilitiesReport.electric.totalAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">เฉลี่ย/ห้อง</p>
                      <p className="text-xl font-bold">
                        {utilitiesReport.electric.averagePerRoom.toFixed(1)}{" "}
                        หน่วย
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">ใช้มากสุด</p>
                      <p className="text-xl font-bold">
                        {utilitiesReport.electric.highestUsage.roomNumber} (
                        {utilitiesReport.electric.highestUsage.usage} หน่วย)
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* By Room Table */}
              <Card>
                <CardHeader>
                  <CardTitle>รายละเอียดแยกตามห้อง</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">ห้อง</th>
                          <th className="text-right py-2">น้ำ (หน่วย)</th>
                          <th className="text-right py-2">ค่าน้ำ</th>
                          <th className="text-right py-2">ไฟ (หน่วย)</th>
                          <th className="text-right py-2">ค่าไฟ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {utilitiesReport.byRoom.map((room) => (
                          <tr key={room.roomNumber} className="border-b">
                            <td className="py-2">{room.roomNumber}</td>
                            <td className="text-right">
                              {room.waterUsage.toFixed(1)}
                            </td>
                            <td className="text-right">
                              {formatCurrency(Number(room.waterAmount))}
                            </td>
                            <td className="text-right">
                              {room.electricUsage.toFixed(1)}
                            </td>
                            <td className="text-right">
                              {formatCurrency(Number(room.electricAmount))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
