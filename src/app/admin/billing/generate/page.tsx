"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useInvoicePreview, useGenerateInvoices } from "@/hooks/api/use-invoices";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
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
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ArrowLeft, Eye, CheckCircle, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const generateSchema = z.object({
  month: z.string().min(1, "กรุณาเลือกเดือน"),
  year: z.string().min(1, "กรุณาเลือกปี"),
  dueDate: z.string().min(1, "กรุณาระบุวันครบกำหนด"),
});

type GenerateFormData = z.infer<typeof generateSchema>;

export default function GenerateInvoicesPage() {
  const router = useRouter();
  const [showPreview, setShowPreview] = useState(false);
  const [meterReadings, setMeterReadings] = useState<Record<string, { water: number; electric: number }>>({});

  const form = useForm<GenerateFormData>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      month: (new Date().getMonth() + 1).toString(),
      year: new Date().getFullYear().toString(),
      dueDate: "5",
    },
  });

  const month = parseInt(form.watch("month"));
  const year = parseInt(form.watch("year"));

  const { data: preview, isLoading: isLoadingPreview } = useInvoicePreview(
    showPreview ? month : 0,
    showPreview ? year : 0
  );
  const generateMutation = useGenerateInvoices();

  const handlePreview = async () => {
    const isValid = await form.trigger();
    if (!isValid) return;
    setShowPreview(true);
  };

  const handleGenerate = async () => {
    if (!preview?.preview) return;

    const invoices = preview.preview.map((item) => ({
      tenantId: item.tenantId,
      waterCurrent: meterReadings[item.tenantId]?.water || item.waterCurrent,
      electricCurrent: meterReadings[item.tenantId]?.electric || item.electricCurrent,
    }));

    try {
      await generateMutation.mutateAsync({
        month,
        year,
        dueDate: `${year}-${String(month).padStart(2, "0")}-${form.getValues("dueDate").padStart(2, "0")}`,
        invoices,
      });
      toast.success(`สร้างบิลสำเร็จ ${invoices.length} รายการ`);
      router.push("/admin/billing/invoices");
    } catch (error: any) {
      toast.error(error.message || "ไม่สามารถสร้างบิลได้");
    }
  };

  const updateMeterReading = (tenantId: string, type: "water" | "electric", value: number) => {
    setMeterReadings((prev) => ({
      ...prev,
      [tenantId]: {
        ...prev[tenantId],
        [type]: value,
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/billing/invoices">
            <ArrowLeft className="w-4 h-4 mr-2" />
            กลับไปใบแจ้งหนี้
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">สร้างใบแจ้งหนี้ประจำเดือน</h1>
      </div>

      <Form {...form}>
        <div className="grid gap-6">
          {/* Billing Period */}
          <Card>
            <CardHeader>
              <CardTitle>รอบบิลที่จะสร้าง</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="month"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>เดือน *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกเดือน" />
                          </SelectTrigger>
                        </FormControl>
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
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ปี *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกปี" />
                          </SelectTrigger>
                        </FormControl>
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
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>กำหนดวันชำระ (วันที่ของเดือน) *</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="31" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {!showPreview ? (
                <Button onClick={handlePreview} className="w-full">
                  <Eye className="w-4 h-4 mr-2" />
                  ดูตัวอย่าง
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => setShowPreview(false)}
                  className="w-full"
                >
                  แก้ไขข้อมูล
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Preview */}
          {showPreview && (
            <Card>
              <CardHeader>
                <CardTitle>ตัวอย่างใบแจ้งหนี้ที่จะสร้าง</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingPreview ? (
                  <div className="text-center py-8">กำลังโหลด...</div>
                ) : !preview ? (
                  <div className="text-center py-8 text-gray-500">
                    ไม่พบข้อมูล
                  </div>
                ) : (
                  <>
                    <div className="bg-blue-50 p-4 rounded-lg mb-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm text-gray-600">
                            จำนวนผู้เช่าที่จะสร้างบิล
                          </p>
                          <p className="text-2xl font-bold">
                            {preview.totalInvoices} ราย
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            ยอดรวมประมาณการ
                          </p>
                          <p className="text-2xl font-bold">
                            {formatCurrency(preview.totalAmount)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {preview.missingMeters > 0 && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4 flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                        <div>
                          <p className="font-medium text-amber-800">
                            มี {preview.missingMeters} ราย ที่ยังไม่มีมิเตอร์ย้อนหลัง
                          </p>
                          <p className="text-sm text-amber-700">
                            กรุณาตรวจสอบและกรอกเลขมิเตอร์ให้ถูกต้อง
                          </p>
                        </div>
                      </div>
                    )}

                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ห้อง</TableHead>
                          <TableHead>ผู้เช่า</TableHead>
                          <TableHead>เลขมิเตอร์น้ำ</TableHead>
                          <TableHead>เลขมิเตอร์ไฟ</TableHead>
                          <TableHead className="text-right">ประมาณการ</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {preview.preview.map((item) => (
                          <TableRow key={item.tenantId}>
                            <TableCell>{item.roomNumber}</TableCell>
                            <TableCell>{item.tenantName}</TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <p className="text-xs text-gray-500">
                                  ก่อน: {item.waterCurrent}
                                </p>
                                <Input
                                  type="number"
                                  placeholder="เลขปัจจุบัน"
                                  className="w-24"
                                  onChange={(e) =>
                                    updateMeterReading(
                                      item.tenantId,
                                      "water",
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                />
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <p className="text-xs text-gray-500">
                                  ก่อน: {item.electricCurrent}
                                </p>
                                <Input
                                  type="number"
                                  placeholder="เลขปัจจุบัน"
                                  className="w-24"
                                  onChange={(e) =>
                                    updateMeterReading(
                                      item.tenantId,
                                      "electric",
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                />
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(item.estimatedTotal)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    <Separator className="my-4" />

                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                      <p className="text-sm text-amber-800">
                        ⚠️ การดำเนินการนี้จะสร้างใบแจ้งหนี้สำหรับผู้เช่าทุกราย
                        กรุณาตรวจสอบข้อมูลให้ถูกต้องก่อนยืนยัน
                      </p>
                    </div>

                    <div className="flex justify-end gap-4">
                      <Button
                        variant="outline"
                        onClick={() => setShowPreview(false)}
                      >
                        ยกเลิก
                      </Button>
                      <Button
                        onClick={handleGenerate}
                        disabled={generateMutation.isPending}
                      >
                        {generateMutation.isPending ? (
                          "กำลังสร้าง..."
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            สร้างบิลทั้งหมด ({preview.totalInvoices} ราย)
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </Form>
    </div>
  );
}
