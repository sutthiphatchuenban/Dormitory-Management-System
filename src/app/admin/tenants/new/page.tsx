"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateTenant } from "@/hooks/api/use-tenants";
import { useRooms } from "@/hooks/api/use-rooms";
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
import { ArrowLeft, User, Home, FileText, Phone } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

// Helper to format date as YYYY-MM-DD
const formatDateInput = (date: Date) => {
  return date.toISOString().split("T")[0];
};

const tenantSchema = z.object({
  // User info
  email: z.string().email("อีเมลไม่ถูกต้อง"),
  password: z.string().min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"),
  firstName: z.string().min(1, "กรุณากรอกชื่อ"),
  lastName: z.string().min(1, "กรุณากรอกนามสกุล"),
  phone: z.string().optional(),

  // ID Card info
  idCardNumber: z.string().length(13, "เลขบัตรประชาชนต้องมี 13 หลัก").optional().or(z.literal("")),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),

  // Room info
  roomId: z.string().min(1, "กรุณาเลือกห้อง"),

  // Contract info
  startDate: z.string().min(1, "กรุณาระบุวันเริ่มสัญญา"),
  endDate: z.string().min(1, "กรุณาระบุวันสิ้นสุดสัญญา"),
  depositAmount: z.string().min(1, "กรุณาระบุเงินประกัน"),
});

type TenantFormData = z.infer<typeof tenantSchema>;

export default function NewTenantPage() {
  const router = useRouter();
  const createTenant = useCreateTenant();
  const { data: rooms, isLoading: isLoadingRooms } = useRooms({
    status: "AVAILABLE",
  });

  const form = useForm<TenantFormData>({
    resolver: zodResolver(tenantSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      phone: "",
      idCardNumber: "",
      emergencyContact: "",
      emergencyPhone: "",
      roomId: "",
      startDate: formatDateInput(new Date()),
      endDate: formatDateInput(new Date(new Date().setFullYear(new Date().getFullYear() + 1, 0, 0))),
      depositAmount: "7000",
    },
  });

  const onSubmit = async (data: TenantFormData) => {
    try {
      const room = rooms?.find((r) => r.id === data.roomId);
      
      await createTenant.mutateAsync({
        user: {
          email: data.email,
          password: data.password,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
        },
        idCardNumber: data.idCardNumber || undefined,
        emergencyContact: data.emergencyContact,
        emergencyPhone: data.emergencyPhone,
        roomId: data.roomId,
        contract: {
          startDate: data.startDate,
          endDate: data.endDate,
          depositAmount: Number(data.depositAmount),
        },
      });

      toast.success("ลงทะเบียนผู้เช่าสำเร็จ");
      router.push("/admin/tenants");
    } catch (error: any) {
      toast.error(error.message || "ไม่สามารถลงทะเบียนผู้เช่าได้");
    }
  };

  // Auto-calculate end date (1 year from start date)
  const handleStartDateChange = (date: string) => {
    const start = new Date(date);
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);
    end.setDate(end.getDate() - 1);
    form.setValue("endDate", formatDateInput(end));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/tenants">
            <ArrowLeft className="w-4 h-4 mr-2" />
            กลับไปผู้เช่า
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">ลงทะเบียนผู้เช่าใหม่</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Personal Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                ข้อมูลส่วนตัว
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>อีเมล *</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="tenant@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>รหัสผ่าน *</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ชื่อ *</FormLabel>
                      <FormControl>
                        <Input placeholder="สมชาย" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>นามสกุล *</FormLabel>
                      <FormControl>
                        <Input placeholder="ใจดี" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>เบอร์โทรศัพท์</FormLabel>
                    <FormControl>
                      <Input placeholder="0812345678" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* ID Card Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                ข้อมูลบัตรประชาชน
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="idCardNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>เลขบัตรประชาชน</FormLabel>
                    <FormControl>
                      <Input placeholder="1234567890123" maxLength={13} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
                <p className="text-gray-400">📤 อัพโหลดรูปบัตรประชาชน</p>
                <p className="text-sm text-gray-400 mt-1">(ฟีเจอร์นี้จะพัฒนาในภายหลัง)</p>
              </div>
            </CardContent>
          </Card>

          {/* Room Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="w-5 h-5" />
                ข้อมูลห้องพัก
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="roomId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ห้องที่จะเข้าพัก *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="เลือกห้อง" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isLoadingRooms ? (
                          <SelectItem value="loading" disabled>
                            กำลังโหลด...
                          </SelectItem>
                        ) : rooms?.length === 0 ? (
                          <SelectItem value="none" disabled>
                            ไม่มีห้องว่าง
                          </SelectItem>
                        ) : (
                          rooms?.map((room) => (
                            <SelectItem key={room.id} value={room.id}>
                              ห้อง {room.roomNumber} - ชั้น {room.floor} -{" "}
                              {room.type} - ฿{room.basePrice.toLocaleString()}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Contract Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                ข้อมูลสัญญา
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>วันเริ่มสัญญา *</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handleStartDateChange(e.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>วันสิ้นสุดสัญญา *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="depositAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>เงินประกัน (บาท) *</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
                <p className="text-gray-400">📤 อัพโหลดไฟล์สัญญา (PDF)</p>
                <p className="text-sm text-gray-400 mt-1">(ฟีเจอร์นี้จะพัฒนาในภายหลัง)</p>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="w-5 h-5" />
                ข้อมูลติดต่อฉุกเฉิน
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="emergencyContact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ชื่อผู้ติดต่อ</FormLabel>
                      <FormControl>
                        <Input placeholder="คุณแม่" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emergencyPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>เบอร์โทรผู้ติดต่อ</FormLabel>
                      <FormControl>
                        <Input placeholder="0891111111" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/tenants")}
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              disabled={createTenant.isPending}
            >
              {createTenant.isPending ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
