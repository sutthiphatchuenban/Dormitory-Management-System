"use client";

import { useState } from "react";
import { Plus, Search, User, Building2, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  FormMessage,
} from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useStaff, useCreateStaff, useUpdateStaff, useDeactivateStaff, type Staff } from "@/hooks/api/use-staff";
import { toast } from "sonner";
import { useForm, type SubmitHandler } from "react-hook-form";

interface StaffFormData {
  user: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  position: string;
  department: string;
}

export default function StaffPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState<Staff | null>(null);

  const { data: staff, isLoading } = useStaff();
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff(editingStaff?.id || "");
  const deactivateStaff = useDeactivateStaff(staffToDelete?.id || "");

  const form = useForm<StaffFormData>({
    defaultValues: {
      user: {
        email: "",
        password: "",
        firstName: "",
        lastName: "",
        phone: "",
      },
      position: "",
      department: "",
    },
  });

  const filteredStaff = staff?.filter(
    (s) =>
      s.user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateClick = () => {
    setEditingStaff(null);
    form.reset({
      user: {
        email: "",
        password: "",
        firstName: "",
        lastName: "",
        phone: "",
      },
      position: "",
      department: "",
    });
    setDialogOpen(true);
  };

  const handleEditClick = (s: Staff) => {
    setEditingStaff(s);
    form.reset({
      user: {
        email: s.user.email,
        password: "",
        firstName: s.user.firstName,
        lastName: s.user.lastName,
        phone: s.user.phone || "",
      },
      position: s.position,
      department: s.department || "",
    });
    setDialogOpen(true);
  };

  const handleDeleteClick = (s: Staff) => {
    setStaffToDelete(s);
    setDeleteDialogOpen(true);
  };

  const onSubmit: SubmitHandler<StaffFormData> = async (data) => {
    try {
      const submitData = {
        ...data,
        user: {
          ...data.user,
          phone: data.user.phone || undefined,
        },
        department: data.department || undefined,
      };

      if (editingStaff) {
        // For editing, we only update staff fields, not user
        await updateStaff.mutateAsync({
          position: data.position,
          department: data.department || undefined,
        });
        toast.success("แก้ไขข้อมูลพนักงานสำเร็จ");
      } else {
        await createStaff.mutateAsync(submitData);
        toast.success("เพิ่มพนักงานสำเร็จ");
      }
      setDialogOpen(false);
      form.reset();
    } catch (error) {
      toast.error(editingStaff ? "ไม่สามารถแก้ไขข้อมูลพนักงานได้" : "ไม่สามารถเพิ่มพนักงานได้");
    }
  };

  const handleConfirmDelete = async () => {
    if (!staffToDelete) return;

    try {
      await deactivateStaff.mutateAsync();
      toast.success("ลบพนักงานสำเร็จ");
      setDeleteDialogOpen(false);
      setStaffToDelete(null);
    } catch (error) {
      toast.error("ไม่สามารถลบพนักงานได้");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">จัดการพนักงาน</h1>
          <p className="text-muted-foreground">จัดการข้อมูลพนักงานในหอพัก</p>
        </div>
        <Button onClick={handleCreateClick}>
          <Plus className="h-4 w-4 mr-2" />
          เพิ่มพนักงาน
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ค้นหาพนักงาน..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Staff List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            รายชื่อพนักงาน ({filteredStaff?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : filteredStaff?.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">ไม่พบข้อมูลพนักงาน</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredStaff?.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium">
                        {s.user.firstName} {s.user.lastName}
                      </h3>
                      <p className="text-sm text-muted-foreground">{s.user.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary">{s.position}</Badge>
                        {s.department && (
                          <Badge variant="outline">
                            <Building2 className="h-3 w-3 mr-1" />
                            {s.department}
                          </Badge>
                        )}
                        <Badge
                          variant={s.isActive ? "default" : "secondary"}
                          className={s.isActive ? "bg-green-100 text-green-700" : ""}
                        >
                          {s.isActive ? "active" : "inactive"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditClick(s)}>
                        <Edit className="h-4 w-4 mr-2" />
                        แก้ไข
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => handleDeleteClick(s)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        ลบ
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingStaff ? "แก้ไขข้อมูลพนักงาน" : "เพิ่มพนักงานใหม่"}</DialogTitle>
            <DialogDescription>
              {editingStaff
                ? "แก้ไขข้อมูลพนักงานที่มีอยู่"
                : "เพิ่มพนักงานใหม่เข้าสู่ระบบ"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="user.firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ชื่อ</FormLabel>
                      <FormControl>
                        <Input placeholder="ระบุชื่อ" {...field} disabled={!!editingStaff} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="user.lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>นามสกุล</FormLabel>
                      <FormControl>
                        <Input placeholder="ระบุนามสกุล" {...field} disabled={!!editingStaff} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="user.email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>อีเมล</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="ระบุอีเมล" {...field} disabled={!!editingStaff} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!editingStaff && (
                <FormField
                  control={form.control}
                  name="user.password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>รหัสผ่าน</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="ระบุรหัสผ่าน" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="user.phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>เบอร์โทรศัพท์ (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="ระบุเบอร์โทรศัพท์" {...field} disabled={!!editingStaff} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ตำแหน่ง</FormLabel>
                      <FormControl>
                        <Input placeholder="ระบุตำแหน่ง" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>แผนก (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="ระบุแผนก" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  ยกเลิก
                </Button>
                <Button type="submit" disabled={createStaff.isPending || updateStaff.isPending}>
                  {createStaff.isPending || updateStaff.isPending
                    ? "กำลังบันทึก..."
                    : editingStaff
                    ? "บันทึก"
                    : "เพิ่ม"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ยืนยันการลบ</DialogTitle>
            <DialogDescription>
              คุณต้องการลบพนักงาน {staffToDelete?.user.firstName}{" "}
              {staffToDelete?.user.lastName} ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deactivateStaff.isPending}
            >
              {deactivateStaff.isPending ? "กำลังลบ..." : "ลบ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
