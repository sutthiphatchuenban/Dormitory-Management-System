"use client";

import { useState } from "react";
import { Plus, Search, Megaphone, Pin, Calendar, Edit, Trash2, MoreHorizontal } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAnnouncements,
  useCreateAnnouncement,
  useUpdateAnnouncement,
  useDeleteAnnouncement,
  type Announcement,
  type AnnouncementCategory,
  type Priority,
} from "@/hooks/api/use-announcements";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { useForm, type SubmitHandler } from "react-hook-form";

const categoryLabels: Record<AnnouncementCategory, string> = {
  GENERAL: "ทั่วไป",
  MAINTENANCE: "ซ่อมบำรุง",
  PAYMENT: "การชำระเงิน",
  EVENT: "กิจกรรม",
  EMERGENCY: "ฉุกเฉิน",
};

const priorityLabels: Record<Priority, string> = {
  LOW: "ต่ำ",
  MEDIUM: "ปานกลาง",
  HIGH: "สูง",
  URGENT: "ด่วน",
};

const categoryColors: Record<AnnouncementCategory, string> = {
  GENERAL: "bg-blue-100 text-blue-700",
  MAINTENANCE: "bg-amber-100 text-amber-700",
  PAYMENT: "bg-green-100 text-green-700",
  EVENT: "bg-purple-100 text-purple-700",
  EMERGENCY: "bg-red-100 text-red-700",
};

const priorityColors: Record<Priority, string> = {
  LOW: "bg-gray-100 text-gray-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

interface AnnouncementFormData {
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: Priority;
  isPinned: boolean;
  expiresAt: string;
}

export default function AnnouncementsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null);

  const { data: announcements, isLoading } = useAnnouncements();
  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement(editingAnnouncement?.id || "");
  const deleteAnnouncement = useDeleteAnnouncement();

  const form = useForm<AnnouncementFormData>({
    defaultValues: {
      title: "",
      content: "",
      category: "GENERAL",
      priority: "MEDIUM",
      isPinned: false,
      expiresAt: "",
    },
  });

  const filteredAnnouncements = announcements?.filter(
    (a) =>
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      categoryLabels[a.category].includes(searchQuery)
  );

  const handleCreateClick = () => {
    setEditingAnnouncement(null);
    form.reset({
      title: "",
      content: "",
      category: "GENERAL",
      priority: "MEDIUM",
      isPinned: false,
      expiresAt: "",
    });
    setDialogOpen(true);
  };

  const handleEditClick = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    form.reset({
      title: announcement.title,
      content: announcement.content,
      category: announcement.category,
      priority: announcement.priority,
      isPinned: announcement.isPinned,
      expiresAt: announcement.expiresAt
        ? new Date(announcement.expiresAt).toISOString().split("T")[0]
        : "",
    });
    setDialogOpen(true);
  };

  const handleDeleteClick = (announcement: Announcement) => {
    setAnnouncementToDelete(announcement);
    setDeleteDialogOpen(true);
  };

  const onSubmit: SubmitHandler<AnnouncementFormData> = async (data) => {
    try {
      const submitData = {
        ...data,
        expiresAt: data.expiresAt || undefined,
      };

      if (editingAnnouncement) {
        await updateAnnouncement.mutateAsync(submitData);
        toast.success("แก้ไขประกาศสำเร็จ");
      } else {
        await createAnnouncement.mutateAsync(submitData);
        toast.success("สร้างประกาศสำเร็จ");
      }
      setDialogOpen(false);
      form.reset();
    } catch (error) {
      toast.error(editingAnnouncement ? "ไม่สามารถแก้ไขประกาศได้" : "ไม่สามารถสร้างประกาศได้");
    }
  };

  const handleConfirmDelete = async () => {
    if (!announcementToDelete) return;

    try {
      await deleteAnnouncement.mutateAsync(announcementToDelete.id);
      toast.success("ลบประกาศสำเร็จ");
      setDeleteDialogOpen(false);
      setAnnouncementToDelete(null);
    } catch (error) {
      toast.error("ไม่สามารถลบประกาศได้");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">จัดการประกาศ</h1>
          <p className="text-muted-foreground">สร้างและจัดการประกาศสำหรับผู้เช่า</p>
        </div>
        <Button onClick={handleCreateClick}>
          <Plus className="h-4 w-4 mr-2" />
          สร้างประกาศ
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ค้นหาประกาศ..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Announcements List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            รายการประกาศ ({filteredAnnouncements?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : filteredAnnouncements?.length === 0 ? (
            <div className="text-center py-12">
              <Megaphone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">ไม่พบประกาศ</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAnnouncements?.map((announcement) => (
                <div
                  key={announcement.id}
                  className={`p-4 border rounded-lg hover:bg-muted/50 transition-colors ${
                    announcement.isPinned ? "border-primary/50 bg-primary/5" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium">{announcement.title}</h3>
                        {announcement.isPinned && (
                          <Pin className="h-4 w-4 text-primary fill-primary" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {announcement.content}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={categoryColors[announcement.category]}>
                          {categoryLabels[announcement.category]}
                        </Badge>
                        <Badge className={priorityColors[announcement.priority]}>
                          {priorityLabels[announcement.priority]}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(new Date(announcement.createdAt))}
                        </span>
                        {announcement.expiresAt && (
                          <span className="text-xs text-muted-foreground">
                            หมดอายุ: {formatDate(new Date(announcement.expiresAt))}
                          </span>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="ml-2">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditClick(announcement)}>
                          <Edit className="h-4 w-4 mr-2" />
                          แก้ไข
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => handleDeleteClick(announcement)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          ลบ
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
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
            <DialogTitle>{editingAnnouncement ? "แก้ไขประกาศ" : "สร้างประกาศใหม่"}</DialogTitle>
            <DialogDescription>
              {editingAnnouncement
                ? "แก้ไขข้อมูลประกาศที่มีอยู่"
                : "สร้างประกาศใหม่สำหรับผู้เช่า"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>หัวข้อ</FormLabel>
                    <FormControl>
                      <Input placeholder="ระบุหัวข้อประกาศ" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>เนื้อหา</FormLabel>
                    <FormControl>
                      <Textarea placeholder="ระบุเนื้อหาประกาศ" rows={4} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>หมวดหมู่</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกหมวดหมู่" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="GENERAL">{categoryLabels.GENERAL}</SelectItem>
                          <SelectItem value="MAINTENANCE">{categoryLabels.MAINTENANCE}</SelectItem>
                          <SelectItem value="PAYMENT">{categoryLabels.PAYMENT}</SelectItem>
                          <SelectItem value="EVENT">{categoryLabels.EVENT}</SelectItem>
                          <SelectItem value="EMERGENCY">{categoryLabels.EMERGENCY}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ความสำคัญ</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกความสำคัญ" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="LOW">{priorityLabels.LOW}</SelectItem>
                          <SelectItem value="MEDIUM">{priorityLabels.MEDIUM}</SelectItem>
                          <SelectItem value="HIGH">{priorityLabels.HIGH}</SelectItem>
                          <SelectItem value="URGENT">{priorityLabels.URGENT}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="isPinned"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>ปักหมุด</FormLabel>
                        <p className="text-xs text-muted-foreground">แสดงประกาศนี้ด้านบนสุด</p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expiresAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>วันหมดอายุ (optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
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
                <Button type="submit" disabled={createAnnouncement.isPending || updateAnnouncement.isPending}>
                  {createAnnouncement.isPending || updateAnnouncement.isPending
                    ? "กำลังบันทึก..."
                    : editingAnnouncement
                    ? "บันทึก"
                    : "สร้าง"}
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
              คุณต้องการลบประกาศ "{announcementToDelete?.title}" ใช่หรือไม่?
              การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteAnnouncement.isPending}
            >
              {deleteAnnouncement.isPending ? "กำลังลบ..." : "ลบ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
