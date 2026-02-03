"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Building,
  Droplets,
  Zap,
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useInvoice, useSubmitPayment } from "@/hooks/api/use-invoices";
import { useConfig } from "@/hooks/api/use-config";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { LogoUpload } from "@/components/ui/file-upload";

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

export default function TenantInvoiceDetailPage() {
  const params = useParams();
  const invoiceId = params.id as string;
  const [slipUrl, setSlipUrl] = useState<string>("");

  const { data: invoice, isLoading: isLoadingInvoice } = useInvoice(invoiceId);
  const { data: config } = useConfig();
  const submitPayment = useSubmitPayment(invoiceId);

  const handleSubmitPayment = async () => {
    if (!slipUrl) {
      toast.error("กรุณาอัปโหลดสลิปการโอน");
      return;
    }

    try {
      await submitPayment.mutateAsync({
        slipImageUrl: slipUrl,
        paidAmount: Number(invoice?.totalAmount) || 0,
        paymentMethod: "BANK_TRANSFER",
      });
      toast.success("ส่งหลักฐานการชำระเงินสำเร็จ");
      setSlipUrl("");
    } catch (error) {
      toast.error("ไม่สามารถส่งหลักฐานการชำระเงินได้");
    }
  };

  if (isLoadingInvoice) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">ไม่พบข้อมูลบิล</p>
        <Link href="/tenant/invoices">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            กลับไปหน้ารายการบิล
          </Button>
        </Link>
      </div>
    );
  }

  const canPay = invoice.status === "PENDING" || invoice.status === "OVERDUE";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/tenant/invoices">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">รายละเอียดบิล</h1>
          <p className="text-muted-foreground">{invoice.invoiceNumber}</p>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground">สถานะ:</span>
        <Badge className={invoiceStatusColors[invoice.status]}>
          {invoiceStatusLabels[invoice.status]}
        </Badge>
      </div>

      {/* Invoice Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            รายละเอียดบิล
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-muted-foreground">งวด</span>
            <span>{invoice.month}/{invoice.year}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">ครบกำหนด</span>
            <span>{formatDate(new Date(invoice.dueDate))}</span>
          </div>

          {/* Room Price */}
          <div className="flex justify-between pt-4 border-t">
            <span className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              ค่าเช่าห้อง
            </span>
            <span>{formatCurrency(Number(invoice.roomPrice))}</span>
          </div>

          {/* Water */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-blue-500" />
                ค่าน้ำ
              </span>
              <span>{formatCurrency(Number(invoice.waterAmount))}</span>
            </div>
            <div className="text-sm text-muted-foreground pl-6">
              {invoice.waterPrevious} → {invoice.waterCurrent} = {invoice.waterUsage.toFixed(2)} หน่วย
              @ {config?.waterRate || 18} ฿/หน่วย
            </div>
          </div>

          {/* Electric */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-500" />
                ค่าไฟ
              </span>
              <span>{formatCurrency(Number(invoice.electricAmount))}</span>
            </div>
            <div className="text-sm text-muted-foreground pl-6">
              {invoice.electricPrevious} → {invoice.electricCurrent} = {invoice.electricUsage.toFixed(2)} หน่วย
              @ {config?.electricRate || 8} ฿/หน่วย
            </div>
          </div>

          {/* Additional Fees & Discount */}
          {Number(invoice.additionalFees) > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">ค่าใช้จ่ายเพิ่มเติม</span>
              <span>{formatCurrency(Number(invoice.additionalFees))}</span>
            </div>
          )}
          {Number(invoice.discount) > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">ส่วนลด</span>
              <span className="text-green-600">-{formatCurrency(Number(invoice.discount))}</span>
            </div>
          )}

          {/* Total */}
          <div className="flex justify-between pt-4 border-t">
            <span className="font-bold text-lg">ยอดรวม</span>
            <span className="font-bold text-xl text-primary">
              {formatCurrency(Number(invoice.totalAmount))}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Payment Info */}
      {canPay && config && (
        <Card>
          <CardHeader>
            <CardTitle>ข้อมูลการโอนเงิน</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">ธนาคาร</span>
              <span>{config.bankName || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">เลขบัญชี</span>
              <span className="font-mono">{config.accountNumber || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">ชื่อบัญชี</span>
              <span>{config.accountName || "-"}</span>
            </div>
            <div className="flex justify-between pt-4 border-t">
              <span className="font-medium">ยอดที่ต้องโอน</span>
              <span className="font-bold text-lg">
                {formatCurrency(Number(invoice.totalAmount))}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Form */}
      {canPay && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              อัปโหลดสลิปการโอน
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                สลิปการโอนเงิน
              </label>
              <LogoUpload
                value={slipUrl}
                onChange={setSlipUrl}
                onClear={() => setSlipUrl("")}
              />
              <p className="text-xs text-muted-foreground mt-2">
                รองรับไฟล์ภาพ JPG, PNG ขนาดไม่เกิน 4MB
              </p>
            </div>
            <Button
              onClick={handleSubmitPayment}
              disabled={!slipUrl || submitPayment.isPending}
              className="w-full"
            >
              {submitPayment.isPending ? (
                <>กำลังส่ง...</>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  ยืนยันการชำระเงิน
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Paid Info */}
      {invoice.status === "PAID" && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-medium text-green-800">ชำระเงินแล้ว</p>
                <p className="text-sm text-green-600">
                  ชำระเมื่อ {invoice.paidAt ? formatDate(new Date(invoice.paidAt)) : "-"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Verification */}
      {invoice.status === "PENDING_VERIFICATION" && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-blue-600" />
              <div>
                <p className="font-medium text-blue-800">รอตรวจสอบ</p>
                <p className="text-sm text-blue-600">
                  หลักฐานการชำระเงินของคุณอยู่ระหว่างการตรวจสอบ
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
