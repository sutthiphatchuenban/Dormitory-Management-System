"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTenants } from "@/hooks/api/use-tenants";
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
import { Search, Plus, User, Phone } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default function TenantsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");

  const { data: tenants, isLoading } = useTenants({
    status: status || undefined,
    search: search || undefined,
  });

  const getStatusBadge = (contractStatus?: string) => {
    switch (contractStatus) {
      case "ACTIVE":
        return (
          <Badge className="bg-green-500 hover:bg-green-600">อยู่ปกติ</Badge>
        );
      case "EXPIRED":
        return (
          <Badge variant="secondary" className="text-gray-600">
            หมดสัญญา
          </Badge>
        );
      case "TERMINATED":
        return (
          <Badge variant="destructive" className="bg-red-500">
            สิ้นสัญญา
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-amber-500 border-amber-500">
            ยังไม่มีห้อง
          </Badge>
        );
    }
  };

  const isExpiringSoon = (endDate?: string) => {
    if (!endDate) return false;
    const end = new Date(endDate);
    const now = new Date();
    const diffDays = Math.ceil(
      (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diffDays <= 30 && diffDays >= 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">จัดการผู้เช่า</h1>
          <p className="text-gray-500 mt-1">
            จัดการข้อมูลผู้เช่าและสัญญาเช่า
          </p>
        </div>
        <Button onClick={() => router.push("/admin/tenants/new")}>
          <Plus className="w-4 h-4 mr-2" />
          ลงทะเบียนผู้เช่าใหม่
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="ค้นหาผู้เช่า..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={status || "all"} onValueChange={(v) => setStatus(v === "all" ? "" : v)}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="สถานะทั้งหมด" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">สถานะทั้งหมด</SelectItem>
                <SelectItem value="ACTIVE">อยู่ปกติ</SelectItem>
                <SelectItem value="EXPIRED">หมดสัญญา</SelectItem>
                <SelectItem value="TERMINATED">สิ้นสัญญา</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tenants Table */}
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
                  <TableHead>ผู้เช่า</TableHead>
                  <TableHead>ห้อง/ชั้น</TableHead>
                  <TableHead>สัญญา</TableHead>
                  <TableHead>ค่าเช่า</TableHead>
                  <TableHead>สถานะ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <User className="w-12 h-12 text-gray-300" />
                        <p className="text-gray-500">ไม่พบข้อมูลผู้เช่า</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  tenants?.map((tenant) => (
                    <TableRow
                      key={tenant.id}
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() =>
                        router.push(`/admin/tenants/${tenant.id}`)
                      }
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {tenant.user.firstName} {tenant.user.lastName}
                            </p>
                            <p className="text-sm text-gray-500">
                              {tenant.user.email}
                            </p>
                            {tenant.user.phone && (
                              <p className="text-sm text-gray-400 flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {tenant.user.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {tenant.room ? (
                          <div>
                            <p className="font-medium">
                              ห้อง {tenant.room.roomNumber}
                            </p>
                            <p className="text-sm text-gray-500">
                              ชั้น {tenant.room.floor}
                            </p>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {tenant.contract ? (
                          <div>
                            <p className="text-sm">
                              ถึง{" "}
                              {formatDate(new Date(tenant.contract.endDate))}
                            </p>
                            {isExpiringSoon(tenant.contract.endDate) && (
                              <Badge
                                variant="outline"
                                className="text-amber-500 border-amber-500 text-xs mt-1"
                              >
                                ใกล้หมดสัญญา
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {tenant.room ? (
                          <span>
                            ฿{tenant.room.basePrice.toLocaleString()}
                            <span className="text-gray-400 text-sm">
                              /เดือน
                            </span>
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(tenant.contract?.status)}
                      </TableCell>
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
