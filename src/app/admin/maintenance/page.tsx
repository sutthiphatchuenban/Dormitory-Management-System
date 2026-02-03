"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useMaintenanceRequests,
  getStatusLabel,
  getPriorityLabel,
  getCategoryLabel,
} from "@/hooks/api/use-maintenance";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Wrench, AlertCircle, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

const STATUS_CONFIG = {
  PENDING: { color: "bg-amber-500", icon: Clock },
  APPROVED: { color: "bg-blue-500", icon: CheckCircle },
  IN_PROGRESS: { color: "bg-purple-500", icon: Wrench },
  COMPLETED: { color: "bg-green-500", icon: CheckCircle },
  CANCELLED: { color: "bg-gray-500", icon: AlertCircle },
};

const PRIORITY_CONFIG = {
  LOW: { color: "text-gray-500", bg: "bg-gray-100" },
  MEDIUM: { color: "text-amber-600", bg: "bg-amber-100" },
  HIGH: { color: "text-orange-600", bg: "bg-orange-100" },
  URGENT: { color: "text-red-600", bg: "bg-red-100" },
};

export default function MaintenancePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");
  const [priority, setPriority] = useState<string>("");

  const { data: requests, isLoading } = useMaintenanceRequests({
    status: status || undefined,
    priority: priority || undefined,
  });

  const filteredRequests = requests?.filter(
    (req) =>
      req.title.toLowerCase().includes(search.toLowerCase()) ||
      req.room?.roomNumber.includes(search)
  );

  const getStatusBadge = (status: string) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
    if (!config) return <Badge variant="secondary">{getStatusLabel(status)}</Badge>;
    return (
      <Badge className={`${config.color} hover:${config.color}`}>
        {getStatusLabel(status)}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const config = PRIORITY_CONFIG[priority as keyof typeof PRIORITY_CONFIG];
    if (!config) return <Badge variant="secondary">{getPriorityLabel(priority)}</Badge>;
    return (
      <Badge variant="outline" className={`${config.color} ${config.bg}`}>
        {getPriorityLabel(priority)}
      </Badge>
    );
  };

  const getStatusCounts = () => {
    const counts = {
      PENDING: 0,
      APPROVED: 0,
      IN_PROGRESS: 0,
      COMPLETED: 0,
    };
    requests?.forEach((req) => {
      if (counts.hasOwnProperty(req.status)) {
        counts[req.status as keyof typeof counts]++;
      }
    });
    return counts;
  };

  const statusCounts = getStatusCounts();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">จัดการแจ้งซ่อม</h1>
          <p className="text-gray-500 mt-1">
            จัดการคำขอซ่อมบำรุงและมอบหมายงาน
          </p>
        </div>
      </div>

      {/* Status Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card
          className={`cursor-pointer transition-colors ${
            status === "" ? "ring-2 ring-primary" : ""
          }`}
          onClick={() => setStatus("")}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-500">ทั้งหมด</div>
            <div className="text-2xl font-bold">{requests?.length || 0}</div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-colors ${
            status === "PENDING" ? "ring-2 ring-amber-500" : ""
          }`}
          onClick={() => setStatus("PENDING")}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-500">รอดำเนินการ</div>
            <div className="text-2xl font-bold text-amber-500">
              {statusCounts.PENDING}
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-colors ${
            status === "IN_PROGRESS" ? "ring-2 ring-purple-500" : ""
          }`}
          onClick={() => setStatus("IN_PROGRESS")}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-500">กำลังซ่อม</div>
            <div className="text-2xl font-bold text-purple-500">
              {statusCounts.IN_PROGRESS}
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-colors ${
            status === "COMPLETED" ? "ring-2 ring-green-500" : ""
          }`}
          onClick={() => setStatus("COMPLETED")}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-500">เสร็จสิ้น</div>
            <div className="text-2xl font-bold text-green-500">
              {statusCounts.COMPLETED}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="ค้นหาหัวข้อ, ห้อง..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={priority || "all"} onValueChange={(v) => setPriority(v === "all" ? "" : v)}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="ความสำคัญ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="LOW">ต่ำ</SelectItem>
                <SelectItem value="MEDIUM">ปานกลาง</SelectItem>
                <SelectItem value="HIGH">สูง</SelectItem>
                <SelectItem value="URGENT">ด่วน</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>วันที่</TableHead>
                  <TableHead>ห้อง</TableHead>
                  <TableHead>ปัญหา</TableHead>
                  <TableHead>หมวดหมู่</TableHead>
                  <TableHead>ความสำคัญ</TableHead>
                  <TableHead>สถานะ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <Wrench className="w-12 h-12 text-gray-300" />
                        <p className="text-gray-500">ไม่พบคำขอซ่อม</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRequests?.map((request) => (
                    <TableRow
                      key={request.id}
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() =>
                        router.push(`/admin/maintenance/${request.id}`)
                      }
                    >
                      <TableCell>
                        <div className="text-sm">
                          {formatDate(new Date(request.createdAt))}
                        </div>
                      </TableCell>
                      <TableCell>{request.room?.roomNumber || "-"}</TableCell>
                      <TableCell>
                        <div className="font-medium">{request.title}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {request.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getCategoryLabel(request.category)}
                      </TableCell>
                      <TableCell>
                        {getPriorityBadge(request.priority)}
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
