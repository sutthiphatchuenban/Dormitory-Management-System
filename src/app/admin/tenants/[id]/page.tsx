"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useTenant, useCheckOut } from "@/hooks/api/use-tenants";
import { useContract } from "@/hooks/api/use-contracts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  Home,
  FileText,
  Calendar,
  Wallet,
  Edit,
  LogOut,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { formatDate, formatDateLong, formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function TenantDetailPage() {
  const router = useRouter();
  const params = useParams();
  const tenantId = params.id as string;
  const [showCheckOutDialog, setShowCheckOutDialog] = useState(false);

  const { data: tenant, isLoading } = useTenant(tenantId);
  const { data: contract } = useContract(tenantId);
  const checkOutMutation = useCheckOut();

  const checkOutForm = useForm({
    defaultValues: {
      checkOutDate: new Date().toISOString().split("T")[0],
      returnDeposit: tenant?.contract?.depositAmount || 0,
      deductionReason: "",
      notes: "",
    },
  });

  const handleCheckOut = async (data: any) => {
    try {
      await checkOutMutation.mutateAsync({
        id: tenantId,
        data: {
          ...data,
          returnDeposit: Number(data.returnDeposit),
        },
      });
      toast.success("ดำเนินการเช็คเอาท์สำเร็จ");
      setShowCheckOutDialog(false);
    } catch (error: any) {
      toast.error(error.message || "ไม่สามารถดำเนินการเช็คเอาท์ได้");
    }
  };

  const getStatusBadge = (contractStatus?: string) => {
    switch (contractStatus) {
      case "ACTIVE":
        return <Badge className="bg-green-500 hover:bg-green-600">ใช้งานอยู่</Badge>;
      case "EXPIRED":
        return <Badge variant="secondary">หมดสัญญา</Badge>;
      case "TERMINATED":
        return <Badge variant="destructive">สิ้นสัญญา</Badge>;
      default:
        return <Badge variant="outline">ไม่มีสัญญา</Badge>;
    }
  };

  const getInvoiceStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return <Badge className="bg-green-500">ชำระแล้ว</Badge>;
      case "PENDING":
        return (
          <Badge variant="outline" className="text-amber-500 border-amber-500">
            รอชำระ
          </Badge>
        );
      case "PENDING_VERIFICATION":
        return (
          <Badge variant="outline" className="text-blue-500 border-blue-500">
            รอตรวจสอบ
          </Badge>
        );
      case "OVERDUE":
        return <Badge variant="destructive">ค้างชำระ</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">ไม่พบข้อมูลผู้เช่า</p>
        <Button asChild className="mt-4">
          <Link href="/admin/tenants">กลับไปรายการผู้เช่า</Link>
        </Button>
      </div>
    );
  }

  const hasPendingInvoices = tenant.invoices?.some(
    (inv) => inv.status === "PENDING" || inv.status === "OVERDUE"
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/tenants">
              <ArrowLeft className="w-4 h-4 mr-2" />
              กลับไปผู้เช่า
            </Link>
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/admin/tenants/${tenantId}/edit`)}
          >
            <Edit className="w-4 h-4 mr-2" />
            แก้ไข
          </Button>
          {tenant.contract?.status === "ACTIVE" && (
            <Button
              variant="destructive"
              onClick={() => setShowCheckOutDialog(true)}
              disabled={hasPendingInvoices}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Check-out
            </Button>
          )}
        </div>
      </div>

      {/* Profile Header */}
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
          <User className="w-8 h-8 text-blue-600" />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">
            {tenant.user.firstName} {tenant.user.lastName}
          </h1>
          <p className="text-gray-500">{tenant.user.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <Phone className="w-4 h-4 text-gray-400" />
            <span>{tenant.user.phone || "-"}</span>
          </div>
        </div>
      </div>

      {/* Room Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="w-5 h-5" />
            ข้อมูลห้องพัก
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {tenant.room ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">ห้อง</span>
                <span className="font-medium">{tenant.room.roomNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">ชั้น</span>
                <span className="font-medium">{tenant.room.floor}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">ค่าเช่า</span>
                <span className="font-medium">
                  {formatCurrency(tenant.room.basePrice)}/เดือน
                </span>
              </div>
              <Button
                variant="link"
                className="p-0"
                onClick={() => router.push(`/admin/rooms/${tenant.roomId}`)}
              >
                ดูรายละเอียดห้อง →
              </Button>
            </>
          ) : (
            <p className="text-gray-500">ยังไม่มีห้องพัก</p>
          )}
        </CardContent>
      </Card>

      {/* Personal Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            ข้อมูลส่วนตัว
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">เลขบัตรประชาชน</span>
            <span className="font-medium">
              {tenant.idCardNumber ? tenant.idCardNumber.replace(/(\d{1})(\d{4})(\d{5})(\d{2})(\d{1})/, "$1-$2-$3-$4-$5") : "-"}
            </span>
          </div>
          {tenant.idCardImage && (
            <Button variant="outline" size="sm">
              ดูรูปบัตรประชาชน
            </Button>
          )}
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-gray-500">บุคคลติดต่อฉุกเฉิน</span>
            <span className="font-medium">{tenant.emergencyContact || "-"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-500">เบอร์ติดต่อฉุกเฉิน</span>
            <span className="font-medium">{tenant.emergencyPhone || "-"}</span>
          </div>
        </CardContent>
      </Card>

      {/* Contract Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            สัญญาเช่า
            {getStatusBadge(tenant.contract?.status)}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {tenant.contract ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">เลขที่สัญญา</span>
                <span className="font-medium">{tenant.contract.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">ระยะเวลา</span>
                <span className="font-medium">
                  {formatDate(new Date(tenant.contract.startDate))} -{" "}
                  {formatDate(new Date(tenant.contract.endDate))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">เงินประกัน</span>
                <span className="font-medium">
                  {formatCurrency(Number(tenant.contract.depositAmount))}
                </span>
              </div>
              {contract?.documentUrl && (
                <Button variant="outline" size="sm">
                  ดูเอกสารสัญญา
                </Button>
              )}
            </>
          ) : (
            <p className="text-gray-500">ไม่มีสัญญาเช่า</p>
          )}
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            ประวัติการชำระเงิน
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tenant.invoices && tenant.invoices.length > 0 ? (
            <div className="space-y-3">
              {tenant.invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium">
                      {invoice.invoiceNumber}
                    </p>
                    <p className="text-sm text-gray-500">
                      {invoice.month}/{invoice.year}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {formatCurrency(invoice.totalAmount)}
                    </p>
                    {getInvoiceStatusBadge(invoice.status)}
                  </div>
                </div>
              ))}
              <Button variant="link" className="p-0">
                ดูประวัติทั้งหมด →
              </Button>
            </div>
          ) : (
            <p className="text-gray-500">ยังไม่มีประวัติการชำระเงิน</p>
          )}
        </CardContent>
      </Card>

      {/* Check-out Dialog */}
      <Dialog open={showCheckOutDialog} onOpenChange={setShowCheckOutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ดำเนินการ Check-out</DialogTitle>
            <DialogDescription>
              ยืนยันการเช็คเอาท์ผู้เช่าและคืนห้อง
            </DialogDescription>
          </DialogHeader>

          {hasPendingInvoices && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
              <div>
                <p className="font-medium text-amber-800">มีบิลค้างชำระ</p>
                <p className="text-sm text-amber-700">
                  กรุณาตรวจสอบให้ผู้เช่าชำระบิลที่ค้างก่อนดำเนินการ check-out
                </p>
              </div>
            </div>
          )}

          <Form {...checkOutForm}>
            <form
              onSubmit={checkOutForm.handleSubmit(handleCheckOut)}
              className="space-y-4"
            >
              <FormField
                control={checkOutForm.control}
                name="checkOutDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>วันที่เช็คเอาท์</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={checkOutForm.control}
                name="returnDeposit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>จำนวนเงินประกันที่คืน (บาท)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={checkOutForm.control}
                name="deductionReason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>เหตุผลการหักเงินประกัน (ถ้ามี)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={checkOutForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>หมายเหตุ</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCheckOutDialog(false)}
                >
                  ยกเลิก
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={hasPendingInvoices || checkOutMutation.isPending}
                >
                  {checkOutMutation.isPending ? (
                    "กำลังดำเนินการ..."
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      ยืนยัน Check-out
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
