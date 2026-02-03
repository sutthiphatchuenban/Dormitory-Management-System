"use client";

import { useEffect } from "react";
import { Building2, MapPin, Phone, Mail, Droplets, Zap, Landmark, CreditCard, User, Save, ImageIcon } from "lucide-react";
import { LogoUpload } from "@/components/ui/file-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useConfig, useUpdateConfig, type UpdateConfigData } from "@/hooks/api/use-config";
import { toast } from "sonner";
import { useForm, type SubmitHandler } from "react-hook-form";

interface ConfigFormData {
  name: string;
  address: string;
  phone: string;
  email: string;
  logoUrl: string;
  waterRate: number;
  electricRate: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export default function DormitorySettingsPage() {
  const { data: config, isLoading } = useConfig();
  const updateConfig = useUpdateConfig();

  const form = useForm<ConfigFormData>({
    defaultValues: {
      name: "",
      address: "",
      phone: "",
      email: "",
      logoUrl: "",
      waterRate: 18,
      electricRate: 8,
      bankName: "",
      accountNumber: "",
      accountName: "",
    },
  });

  // Populate form when config is loaded
  useEffect(() => {
    if (config) {
      form.reset({
        name: config.name,
        address: config.address || "",
        phone: config.phone || "",
        email: config.email || "",
        logoUrl: config.logoUrl || "",
        waterRate: config.waterRate,
        electricRate: config.electricRate,
        bankName: config.bankName || "",
        accountNumber: config.accountNumber || "",
        accountName: config.accountName || "",
      });
    }
  }, [config, form]);

  const onSubmit: SubmitHandler<ConfigFormData> = async (data) => {
    try {
      const updateData: UpdateConfigData = {
        name: data.name,
        address: data.address || null,
        phone: data.phone || null,
        email: data.email || null,
        logoUrl: data.logoUrl || null,
        waterRate: Number(data.waterRate),
        electricRate: Number(data.electricRate),
        bankName: data.bankName || null,
        accountNumber: data.accountNumber || null,
        accountName: data.accountName || null,
      };

      await updateConfig.mutateAsync(updateData);
      toast.success("บันทึกการตั้งค่าสำเร็จ");
    } catch (error) {
      toast.error("ไม่สามารถบันทึกการตั้งค่าได้");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">ตั้งค่าหอพัก</h1>
          <p className="text-muted-foreground">จัดการข้อมูลและการตั้งค่าหอพัก</p>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">ตั้งค่าหอพัก</h1>
          <p className="text-muted-foreground">จัดการข้อมูลและการตั้งค่าหอพัก</p>
        </div>
        <Button onClick={form.handleSubmit(onSubmit)} disabled={updateConfig.isPending}>
          <Save className="h-4 w-4 mr-2" />
          {updateConfig.isPending ? "กำลังบันทึก..." : "บันทึก"}
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                ข้อมูลทั่วไป
              </CardTitle>
              <CardDescription>ข้อมูลพื้นฐานของหอพัก</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ชื่อหอพัก</FormLabel>
                    <FormControl>
                      <Input placeholder="ระบุชื่อหอพัก" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      ที่อยู่
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="ระบุที่อยู่หอพัก" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        เบอร์โทรศัพท์
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="ระบุเบอร์โทรศัพท์" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        อีเมล
                      </FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="ระบุอีเมล" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {/* Logo Upload */}
              <div className="mt-4">
                <FormLabel className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  โลโก้หอพัก
                </FormLabel>
                <div className="mt-2">
                  <LogoUpload
                    value={form.watch("logoUrl")}
                    onChange={(url) => form.setValue("logoUrl", url)}
                    onClear={() => form.setValue("logoUrl", "")}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Utility Rates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplets className="h-5 w-5" />
                ค่าน้ำและค่าไฟ
              </CardTitle>
              <CardDescription>กำหนดอัตราค่าน้ำและค่าไฟฟ้าต่อหน่วย</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="waterRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Droplets className="h-4 w-4 text-blue-500" />
                        ค่าน้ำ (บาท/หน่วย)
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="18.00"
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="electricRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-yellow-500" />
                        ค่าไฟ (บาท/หน่วย)
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="8.00"
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Bank Account */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Landmark className="h-5 w-5" />
                บัญชีธนาคารสำหรับโอนเงิน
              </CardTitle>
              <CardDescription>ข้อมูลบัญชีธนาคารสำหรับผู้เช่าโอนค่าเช่า</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="bankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Landmark className="h-4 w-4" />
                      ธนาคาร
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="ระบุชื่อธนาคาร" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="accountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        เลขบัญชี
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="ระบุเลขบัญชี" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="accountName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        ชื่อบัญชี
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="ระบุชื่อบัญชี" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button type="submit" disabled={updateConfig.isPending} size="lg">
              <Save className="h-4 w-4 mr-2" />
              {updateConfig.isPending ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
