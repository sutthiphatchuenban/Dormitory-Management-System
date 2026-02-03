"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard, ChevronRight, AlertCircle, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTenantInvoices } from "@/hooks/api/use-tenant-invoices";
import { formatCurrency, formatDate } from "@/lib/utils";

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

export default function TenantInvoicesPage() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [yearFilter, setYearFilter] = useState<string>("");

  const { data: invoices, isLoading } = useTenantInvoices({
    status: statusFilter || undefined,
    year: yearFilter ? parseInt(yearFilter) : undefined,
  });

  // Get unique years from invoices
  const years = invoices
    ? [...new Set(invoices.map((i) => i.year))].sort((a, b) => b - a)
    : [];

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
      <div>
        <h1 className="text-2xl font-bold">บิลค่าเช่า</h1>
        <p className="text-muted-foreground">รายการบิลค่าเช่าของคุณ</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-2 flex-1">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="สถานะทั้งหมด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">สถานะทั้งหมด</SelectItem>
                  <SelectItem value="PENDING">รอชำระ</SelectItem>
                  <SelectItem value="PENDING_VERIFICATION">รอตรวจสอบ</SelectItem>
                  <SelectItem value="PAID">ชำระแล้ว</SelectItem>
                  <SelectItem value="REJECTED">ปฏิเสธ</SelectItem>
                  <SelectItem value="OVERDUE">ค้างชำระ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Select value={yearFilter || "all"} onValueChange={(v) => setYearFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="ทุกปี" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทุกปี</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Invoices List */}
      {invoices && invoices.length > 0 ? (
        <div className="space-y-4">
          {invoices.map((invoice) => (
            <Link key={invoice.id} href={`/tenant/invoices/${invoice.id}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{invoice.invoiceNumber}</span>
                        <Badge className={invoiceStatusColors[invoice.status]}>
                          {invoiceStatusLabels[invoice.status]}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        งวด {invoice.month}/{invoice.year}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ครบกำหนด: {formatDate(new Date(invoice.dueDate))}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">
                        {formatCurrency(Number(invoice.totalAmount))}
                      </p>
                      <ChevronRight className="h-5 w-5 text-muted-foreground ml-auto" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">ไม่พบรายการบิล</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
