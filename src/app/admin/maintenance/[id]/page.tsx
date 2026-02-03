"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  useMaintenanceRequest,
  useUpdateMaintenanceRequest,
  getStatusLabel,
  getPriorityLabel,
  getCategoryLabel,
} from "@/hooks/api/use-maintenance";
import { useStaff } from "@/hooks/api/use-staff";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  ArrowLeft,
  Wrench,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
} from "lucide-react";
import Link from "next/link";
import { formatDate, formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";

const STATUS_CONFIG = {
  PENDING: { color: "bg-amber-500", label: "รอดำเนินการ" },
  APPROVED: { color: "bg-blue-500", label: "อนุมัติแล้ว" },
  IN_PROGRESS: { color: "bg-purple-500", label: "กำลังซ่อม" },
  COMPLETED: { color: "bg-green-500", label: "เสร็จสิ้น" },
  CANCELLED: { color: "bg-gray-500", label: "ยกเลิก" },
};

const PRIORITY_CONFIG = {
  LOW: { color: "border-gray-400 text-gray-600" },
  MEDIUM: { color: "border-amber-400 text-amber-600" },
  HIGH: { color: "border-orange-400 text-orange-600" },
  URGENT: { color: "border-red-500 text-red-600" },
};

export default function MaintenanceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const requestId = params.id as string;

  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showCostDialog, setShowCostDialog] = useState(false);

  const { data: request, isLoading } = useMaintenanceRequest(requestId);
  const { data: staffList } = useStaff();
  const updateMutation = useUpdateMaintenanceRequest(requestId);

  const assignForm = useForm({
    defaultValues: {
      assignedTo: request?.assignedTo || "",
    },
  });

  const statusForm = useForm({
    defaultValues: {
      status: request?.status || "PENDING",
    },
  });

  const costForm = useForm({
    defaultValues: {
      cost: request?.cost?.toString() || "0",
    },
  });

  const handleAssign = async (data: { assignedTo: string }) => {
    try {
      await updateMutation.mutateAsync({
        assignedTo: data.assignedTo,
        status: "APPROVED",
      });
      toast.success("มอบหมายงานสำเร็จ");
      setShowAssignDialog(false);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleStatusChange = async (data: { status: string }) => {
    try {
      await updateMutation.mutateAsync({
        status: data.status as any,
      });
      toast.success("อัพเดทสถานะสำเร็จ");
      setShowStatusDialog(false);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleCostUpdate = async (data: { cost: string }) => {
    try {
      await updateMutation.mutateAsync({
        cost: Number(data.cost),
      });
      toast.success("บันทึกค่าใช้จ่ายสำเร็จ");
      setShowCostDialog(false);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
    if (!config) return <Badge variant="secondary">{getStatusLabel(status)}</Badge>;
    return <Badge className={`${config.color}`}>{config.label}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const config = PRIORITY_CONFIG[priority as keyof typeof PRIORITY_CONFIG];
    if (!config) return <Badge variant="outline">{getPriorityLabel(priority)}</Badge>;
    return (
      <Badge variant="outline" className={`${config.color} font-semibold`}>
        {getPriorityLabel(priority)}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">ไม่พบข้อมูลคำขอซ่อม</p>
        <Button asChild className="mt-4">
          <Link href="/admin/maintenance">กลับไปรายการซ่อม</Link>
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
            <Link href="/admin/maintenance">
              <ArrowLeft className="w-4 h-4 mr-2" />
              กลับไปแจ้งซ่อม
            </Link>
          </Button>
        </div>
        <div className="flex gap-2">
          {request.status === "PENDING" && (
            <Button onClick={() => setShowAssignDialog(true)}>
              <User className="w-4 h-4 mr-2" />
              มอบหมายงาน
            </Button>
          )}
          {request.status !== "COMPLETED" && request.status !== "CANCELLED" && (
            <Button variant="outline" onClick={() => setShowStatusDialog(true)}>
              อัพเดทสถานะ
            </Button>
          )}
        </div>
      </div>

      {/* Request Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                {getPriorityBadge(request.priority)}
                {getStatusBadge(request.status)}
              </div>
              <h1 className="text-2xl font-bold">{request.title}</h1>
              <p className="text-gray-500 mt-1">
                ห้อง {request.room?.roomNumber} · {getCategoryLabel(request.category)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">ส่งเมื่อ</p>
              <p className="font-medium">{formatDate(new Date(request.createdAt))}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            รายละเอียดปัญหา
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 whitespace-pre-wrap">{request.description}</p>
          {request.images && request.images.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-500 mb-2">รูปภาพประกอบ:</p>
              <div className="flex gap-2">
                {request.images.map((img, idx) => (
                  <div
                    key={idx}
                    className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden"
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assignment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            การมอบหมายงาน
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {request.assignedTo ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">ผู้รับผิดชอบ</span>
                <span className="font-medium">
                  {request.assignedStaff?.user.firstName}{" "}
                  {request.assignedStaff?.user.lastName}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAssignDialog(true)}
              >
                เปลี่ยนผู้รับผิดชอบ
              </Button>
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-500 mb-2">ยังไม่ได้มอบหมายงาน</p>
              <Button onClick={() => setShowAssignDialog(true)}>
                มอบหมายงาน
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cost */}
      {request.status !== "PENDING" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="w-5 h-5" />
              ค่าใช้จ่าย
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">ค่าซ่อมบำรุง</span>
              <span className="font-medium text-xl">
                {request.cost ? formatCurrency(request.cost) : "ยังไม่ระบุ"}
              </span>
            </div>
            {request.status !== "COMPLETED" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCostDialog(true)}
              >
                {request.cost ? "แก้ไขค่าใช้จ่าย" : "บันทึกค่าใช้จ่าย"}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Rating */}
      {request.status === "COMPLETED" && request.rating && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5" />
              คะแนนความพึงพอใจ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-6 h-6 ${
                    i < request.rating! ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                  }`}
                />
              ))}
              <span className="ml-2 text-gray-600">({request.rating}/5)</span>
            </div>
            {request.feedback && (
              <p className="mt-3 text-gray-700 italic">"{request.feedback}"</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Assign Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>มอบหมายงาน</DialogTitle>
            <DialogDescription>เลือกพนักงานที่จะรับผิดชอบงานนี้</DialogDescription>
          </DialogHeader>
          <Form {...assignForm}>
            <form
              onSubmit={assignForm.handleSubmit(handleAssign)}
              className="space-y-4"
            >
              <FormField
                control={assignForm.control}
                name="assignedTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>พนักงาน</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="เลือกพนักงาน" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {staffList?.map((staff: { id: string; user: { firstName: string; lastName: string }; position: string }) => (
                          <SelectItem key={staff.id} value={staff.id}>
                            {staff.user.firstName} {staff.user.lastName} - {staff.position}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAssignDialog(false)}
                >
                  ยกเลิก
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "กำลังบันทึก..." : "มอบหมาย"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Status Dialog */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>อัพเดทสถานะ</DialogTitle>
            <DialogDescription>เปลี่ยนสถานะของคำขอซ่อม</DialogDescription>
          </DialogHeader>
          <Form {...statusForm}>
            <form
              onSubmit={statusForm.handleSubmit(handleStatusChange)}
              className="space-y-4"
            >
              <FormField
                control={statusForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>สถานะ</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="เลือกสถานะ" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PENDING">รอดำเนินการ</SelectItem>
                        <SelectItem value="APPROVED">อนุมัติแล้ว</SelectItem>
                        <SelectItem value="IN_PROGRESS">กำลังซ่อม</SelectItem>
                        <SelectItem value="COMPLETED">เสร็จสิ้น</SelectItem>
                        <SelectItem value="CANCELLED">ยกเลิก</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowStatusDialog(false)}
                >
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

      {/* Cost Dialog */}
      <Dialog open={showCostDialog} onOpenChange={setShowCostDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>บันทึกค่าใช้จ่าย</DialogTitle>
            <DialogDescription>ระบุค่าใช้จ่ายสำหรับงานซ่อม</DialogDescription>
          </DialogHeader>
          <Form {...costForm}>
            <form
              onSubmit={costForm.handleSubmit(handleCostUpdate)}
              className="space-y-4"
            >
              <FormField
                control={costForm.control}
                name="cost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ค่าใช้จ่าย (บาท)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCostDialog(false)}
                >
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
