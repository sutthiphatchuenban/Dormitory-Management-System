"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useInvoices } from "@/hooks/api/use-invoices";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Search, Plus, FileText, Calendar, AlertCircle } from "lucide-react";
import Link from "next/link";
import { formatDate, formatCurrency } from "@/lib/utils";

const INVOICE_STATUS = {
  PENDING: { label: "รอชำระ", color: "bg-amber-500" },
  PENDING_VERIFICATION: { label: "รอตรวจสอบ", color: "bg-blue-500" },
  PAID: { label: "ชำระแล้ว", color: "bg-green-500" },
  REJECTED: { label: "ปฏิเสธ", color: "bg-red-500" },
  OVERDUE: { label: "ค้างชำระ", color: "bg-red-600" },
};

export default function InvoicesPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState<string>("");
  const [year, setYear] = useState<string>(new Date().getFullYear().toString());
  const [activeTab, setActiveTab] = useState("all");

  const { data: invoices, isLoading } = useInvoices({
    month: month ? parseInt(month) : undefined,
    year: year ? parseInt(year) : undefined,
    status: activeTab !== "all" ? activeTab : undefined,
  });

  const filteredInvoices = invoices?.filter(
    (inv) =>
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.tenant?.user.firstName.toLowerCase().includes(search.toLowerCase()) ||
      inv.tenant?.user.lastName.toLowerCase().includes(search.toLowerCase()) ||
      inv.tenant?.room?.roomNumber.includes(search)
  );

  const getStatusCounts = () => {
    const counts = {
      PENDING: 0,
      PENDING_VERIFICATION: 0,
      PAID: 0,
      OVERDUE: 0,
    };
    invoices?.forEach((inv) => {
      if (counts.hasOwnProperty(inv.status)) {
        counts[inv.status as keyof typeof counts]++;
      }
    });
    return counts;
  };

  const statusCounts = getStatusCounts();

  const getStatusBadge = (status: string) => {
    const config = INVOICE_STATUS[status as keyof typeof INVOICE_STATUS];
    if (!config) return <Badge variant="secondary">{status}</Badge>;
    return (
      <Badge className={`${config.color} hover:${config.color}`}>
        {config.label}
      </Badge>
    );
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil(
      (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diffDays;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">จัดการใบแจ้งหนี้</h1>
          <p className="text-gray-500 mt-1">
            จัดการบิลค่าเช่าและติดตามการชำระเงิน
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => router.push("/admin/billing/generate")}>
            <FileText className="w-4 h-4 mr-2" />
            สร้างบิลประจำเดือน
          </Button>
        </div>
      </div>

      {/* Status Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card
          className={`cursor-pointer transition-colors ${
            activeTab === "all" ? "ring-2 ring-primary" : ""
          }`}
          onClick={() => setActiveTab("all")}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-500">ทั้งหมด</div>
            <div className="text-2xl font-bold">{invoices?.length || 0}</div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-colors ${
            activeTab === "PENDING" ? "ring-2 ring-amber-500" : ""
          }`}
          onClick={() => setActiveTab("PENDING")}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-500">รอชำระ</div>
            <div className="text-2xl font-bold text-amber-500">
              {statusCounts.PENDING}
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-colors ${
            activeTab === "PENDING_VERIFICATION" ? "ring-2 ring-blue-500" : ""
          }`}
          onClick={() => setActiveTab("PENDING_VERIFICATION")}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-500">รอตรวจสอบ</div>
            <div className="text-2xl font-bold text-blue-500">
              {statusCounts.PENDING_VERIFICATION}
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-colors ${
            activeTab === "OVERDUE" ? "ring-2 ring-red-600" : ""
          }`}
          onClick={() => setActiveTab("OVERDUE")}
        >
          <CardContent className="p-4">
            <div className="text-sm text-gray-500">ค้างชำระ</div>
            <div className="text-2xl font-bold text-red-600">
              {statusCounts.OVERDUE}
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
                placeholder="ค้นหาเลขที่บิล, ชื่อผู้เช่า, ห้อง..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={month || "all"} onValueChange={(v) => setMonth(v === "all" ? "" : v)}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="เดือน" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                {Array.from({ length: 12 }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {new Date(2024, i, 1).toLocaleString("th-TH", {
                      month: "short",
                    })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={year || "all"} onValueChange={(v) => setYear(v === "all" ? "" : v)}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="ปี" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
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
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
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
                  <TableHead>เลขที่บิล</TableHead>
                  <TableHead>ห้อง</TableHead>
                  <TableHead>ผู้เช่า</TableHead>
                  <TableHead>ยอดรวม</TableHead>
                  <TableHead>กำหนดชำระ</TableHead>
                  <TableHead>สถานะ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="w-12 h-12 text-gray-300" />
                        <p className="text-gray-500">ไม่พบข้อมูลใบแจ้งหนี้</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvoices?.map((invoice) => {
                    const daysUntilDue = getDaysUntilDue(invoice.dueDate);
                    return (
                      <TableRow
                        key={invoice.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() =>
                          router.push(`/admin/billing/invoices/${invoice.id}`)
                        }
                      >
                        <TableCell>
                          <div className="font-medium">
                            {invoice.invoiceNumber}
                          </div>
                          <div className="text-sm text-gray-500">
                            {invoice.month}/{invoice.year}
                          </div>
                        </TableCell>
                        <TableCell>
                          {invoice.tenant?.room?.roomNumber || "-"}
                        </TableCell>
                        <TableCell>
                          {invoice.tenant ? (
                            <div>
                              {invoice.tenant.user.firstName}{" "}
                              {invoice.tenant.user.lastName}
                            </div>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {formatCurrency(invoice.totalAmount)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {formatDate(new Date(invoice.dueDate))}
                          </div>
                          {invoice.status === "PENDING" && daysUntilDue < 0 && (
                            <div className="text-xs text-red-500 flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              ค้างชำระ {Math.abs(daysUntilDue)} วัน
                            </div>
                          )}
                          {invoice.status === "PENDING" &&
                            daysUntilDue >= 0 && (
                              <div className="text-xs text-amber-500">
                                เหลือ {daysUntilDue} วัน
                              </div>
                            )}
                        </TableCell>
                        <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
