"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useInvoice, useVerifyInvoice, useUpdateInvoice } from "@/hooks/api/use-invoices";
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
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle, XCircle, Edit, Send, Printer, Trash2 } from "lucide-react";
import Link from "next/link";
import { formatDate, formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import Image from "next/image";

const INVOICE_STATUS = {
  PENDING: { label: "รอชำระ", color: "bg-amber-500" },
  PENDING_VERIFICATION: { label: "รอตรวจสอบ", color: "bg-blue-500" },
  PAID: { label: "ชำระแล้ว", color: "bg-green-500" },
  REJECTED: { label: "ปฏิเสธ", color: "bg-red-500" },
  OVERDUE: { label: "ค้างชำระ", color: "bg-red-600" },
};

export default function InvoiceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const invoiceId = params.id as string;
  
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [verifyAction, setVerifyAction] = useState<"PAID" | "REJECTED" | null>(null);

  const { data: invoice, isLoading } = useInvoice(invoiceId);
  const verifyMutation = useVerifyInvoice(invoiceId);
  const updateMutation = useUpdateInvoice(invoiceId);

  const verifyForm = useForm({
    defaultValues: {
      notes: "",
    },
  });

  const editForm = useForm({
    defaultValues: {
      waterCurrent: invoice?.waterCurrent || 0,
      electricCurrent: invoice?.electricCurrent || 0,
      additionalFees: invoice?.additionalFees || 0,
      discount: invoice?.discount || 0,
    },
  });

  const handleVerify = async (data: { notes: string }) => {
    if (!verifyAction) return;
    
    try {
      await verifyMutation.mutateAsync({
        status: verifyAction,
        notes: data.notes,
      });
      toast.success(verifyAction === "PAID" ? "อนุมัติการชำระเงินสำเร็จ" : "ปฏิเสธการชำระเงิน");
      setShowVerifyDialog(false);
      verifyForm.reset();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleEdit = async (data: any) => {
    try {
      await updateMutation.mutateAsync({
        waterCurrent: Number(data.waterCurrent),
        electricCurrent: Number(data.electricCurrent),
        additionalFees: Number(data.additionalFees),
        discount: Number(data.discount),
      });
      toast.success("แก้ไขบิลสำเร็จ");
      setShowEditDialog(false);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    const config = INVOICE_STATUS[status as keyof typeof INVOICE_STATUS];
    if (!config) return <Badge variant="secondary">{status}</Badge>;
    return <Badge className={`${config.color}`}>{config.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">ไม่พบข้อมูลใบแจ้งหนี้</p>
        <Button asChild className="mt-4">
          <Link href="/admin/billing/invoices">กลับไปรายการบิล</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/billing/invoices">
              <ArrowLeft className="w-4 h-4 mr-2" />
              กลับไปใบแจ้งหนี้
            </Link>
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Printer className="w-4 h-4 mr-2" />
            พิมพ์
          </Button>
          {invoice.status === "PENDING" && (
            <Button variant="outline" size="sm" onClick={() => setShowEditDialog(true)}>
              <Edit className="w-4 h-4 mr-2" />
              แก้ไข
            </Button>
          )}
          {invoice.status === "PENDING_VERIFICATION" && (
            <>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setVerifyAction("REJECTED");
                  setShowVerifyDialog(true);
                }}
              >
                <XCircle className="w-4 h-4 mr-2" />
                ปฏิเสธ
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  setVerifyAction("PAID");
                  setShowVerifyDialog(true);
                }}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                อนุมัติ
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Invoice Card */}
      <Card className="border-2">
        <CardHeader className="text-center border-b">
          <CardTitle className="text-xl">ใบแจ้งหนี้</CardTitle>
          <p className="text-gray-500">INVOICE</p>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="font-bold text-lg">หอพักสุขใจ</p>
              <p className="text-sm text-gray-500">กรุงเทพฯ 10110</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">เลขที่: {invoice.invoiceNumber}</p>
              <p className="text-sm text-gray-500">
                วันที่: {formatDate(new Date(invoice.createdAt))}
              </p>
              <p className="text-sm text-gray-500">
                กำหนดชำระ: {formatDate(new Date(invoice.dueDate))}
              </p>
              <div className="mt-2">{getStatusBadge(invoice.status)}</div>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Tenant Info */}
          <div className="mb-6">
            <p className="text-sm text-gray-500">ผู้เช่า:</p>
            <p className="font-medium">
              {invoice.tenant?.user.firstName} {invoice.tenant?.user.lastName}
            </p>
            <p className="text-sm text-gray-500">
              ห้อง: {invoice.tenant?.room?.roomNumber}
            </p>
          </div>

          {/* Invoice Items */}
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">รายการ</th>
                <th className="text-right py-2">จำนวน</th>
                <th className="text-right py-2">ราคา</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-3">
                  <p>ค่าเช่าห้อง ({invoice.month}/{invoice.year})</p>
                </td>
                <td className="text-right">1</td>
                <td className="text-right">{formatCurrency(invoice.roomPrice)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-3">
                  <p>ค่าน้ำประปา</p>
                  <p className="text-sm text-gray-500">
                    {invoice.waterUsage} หน่วย (เลขมิเตอร์: {invoice.waterPrevious} → {invoice.waterCurrent})
                  </p>
                </td>
                <td className="text-right">{invoice.waterUsage}</td>
                <td className="text-right">{formatCurrency(invoice.waterAmount)}</td>
              </tr>
              <tr className="border-b">
                <td className="py-3">
                  <p>ค่าไฟฟ้า</p>
                  <p className="text-sm text-gray-500">
                    {invoice.electricUsage} หน่วย (เลขมิเตอร์: {invoice.electricPrevious} → {invoice.electricCurrent})
                  </p>
                </td>
                <td className="text-right">{invoice.electricUsage}</td>
                <td className="text-right">{formatCurrency(invoice.electricAmount)}</td>
              </tr>
              {invoice.additionalFees > 0 && (
                <tr className="border-b">
                  <td className="py-3">ค่าใช้จ่ายเพิ่มเติม</td>
                  <td className="text-right">-</td>
                  <td className="text-right">{formatCurrency(invoice.additionalFees)}</td>
                </tr>
              )}
              {invoice.discount > 0 && (
                <tr className="border-b">
                  <td className="py-3">ส่วนลด</td>
                  <td className="text-right">-</td>
                  <td className="text-right text-green-600">
                    -{formatCurrency(invoice.discount)}
                  </td>
                </tr>
              )}
              <tr className="font-bold text-lg">
                <td className="py-4">รวมทั้งสิ้น</td>
                <td></td>
                <td className="text-right">{formatCurrency(invoice.totalAmount)}</td>
              </tr>
            </tbody>
          </table>

          {/* Payment Info */}
          {invoice.status !== "PENDING" && (
            <>
              <Separator className="my-4" />
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-medium mb-2">💳 การชำระเงิน</p>
                {invoice.slipImageUrl && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-500 mb-2">หลักฐานการชำระ:</p>
                    <div className="relative w-64 h-40 bg-gray-200 rounded-lg overflow-hidden">
                      <img
                        src={invoice.slipImageUrl}
                        alt="สลิปการโอน"
                        className="object-cover w-full h-full"
                      />
                    </div>
                  </div>
                )}
                {invoice.paidAt && (
                  <p className="text-sm">
                    ชำระเมื่อ: {formatDate(new Date(invoice.paidAt))}
                  </p>
                )}
                {invoice.paidAmount && (
                  <p className="text-sm">จำนวน: {formatCurrency(invoice.paidAmount)}</p>
                )}
                {invoice.paymentMethod && (
                  <p className="text-sm">วิธีการ: {invoice.paymentMethod}</p>
                )}
                {invoice.verifiedAt && (
                  <p className="text-sm">
                    ตรวจสอบเมื่อ: {formatDate(new Date(invoice.verifiedAt))}
                  </p>
                )}
                {invoice.notes && (
                  <p className="text-sm text-gray-500 mt-2">หมายเหตุ: {invoice.notes}</p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Verify Dialog */}
      <Dialog open={showVerifyDialog} onOpenChange={setShowVerifyDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {verifyAction === "PAID" ? "อนุมัติการชำระเงิน" : "ปฏิเสธการชำระเงิน"}
            </DialogTitle>
            <DialogDescription>
              {verifyAction === "PAID"
                ? "ยืนยันการชำระเงินของผู้เช่า"
                : "ระบุเหตุผลการปฏิเสธ"}
            </DialogDescription>
          </DialogHeader>
          <Form {...verifyForm}>
            <form onSubmit={verifyForm.handleSubmit(handleVerify)} className="space-y-4">
              <FormField
                control={verifyForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>หมายเหตุ</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={
                          verifyAction === "PAID"
                            ? "ตรวจสอบถูกต้อง"
                            : "ระบุเหตุผลการปฏิเสธ"
                        }
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowVerifyDialog(false)}>
                  ยกเลิก
                </Button>
                <Button
                  type="submit"
                  variant={verifyAction === "PAID" ? "default" : "destructive"}
                  disabled={verifyMutation.isPending}
                >
                  {verifyMutation.isPending
                    ? "กำลังดำเนินการ..."
                    : verifyAction === "PAID"
                    ? "อนุมัติ"
                    : "ปฏิเสธ"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>แก้ไขบิล</DialogTitle>
            <DialogDescription>แก้ไขข้อมูลมิเตอร์และค่าใช้จ่าย</DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="waterCurrent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>เลขมิเตอร์น้ำ</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="electricCurrent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>เลขมิเตอร์ไฟ</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="additionalFees"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ค่าใช้จ่ายเพิ่มเติม</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="discount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ส่วนลด</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>
                  ยกเลิก
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "กำลังบันทึก..." : "บันทึก"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
