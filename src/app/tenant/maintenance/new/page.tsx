"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Wrench, Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useCreateMaintenanceRequest } from "@/hooks/api/use-maintenance";
import { useTenantDashboard } from "@/hooks/api/use-tenant-dashboard";
import { toast } from "sonner";

const categoryLabels: Record<string, string> = {
  PLUMBING: "ประปา",
  ELECTRICAL: "ไฟฟ้า",
  APPLIANCE: "เครื่องใช้ไฟฟ้า",
  FURNITURE: "เฟอร์นิเจอร์",
  STRUCTURAL: "โครงสร้าง",
  CLEANING: "ทำความสะอาด",
  OTHER: "อื่นๆ",
};

const priorityLabels: Record<string, string> = {
  LOW: "ต่ำ",
  MEDIUM: "ปานกลาง",
  HIGH: "สูง",
  URGENT: "ด่วน",
};

export default function NewMaintenanceRequestPage() {
  const router = useRouter();
  const { data: dashboard } = useTenantDashboard();
  const createRequest = useCreateMaintenanceRequest();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [images, setImages] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!dashboard?.room?.id) {
      toast.error("ไม่พบข้อมูลห้องพัก");
      return;
    }

    if (!title || !description || !category) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
      await createRequest.mutateAsync({
        title,
        description,
        category: category as any,
        priority: priority as any,
        roomId: dashboard.room.id,
        images,
      });
      toast.success("แจ้งซ่อมสำเร็จ");
      router.push("/tenant/maintenance");
    } catch (error) {
      toast.error("ไม่สามารถแจ้งซ่อมได้");
    }
  };

  const handleImageUpload = (url: string) => {
    if (images.length < 5) {
      setImages([...images, url]);
    } else {
      toast.error("สามารถอัปโหลดรูปได้สูงสุด 5 รูป");
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/tenant/maintenance">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">แจ้งซ่อมใหม่</h1>
          <p className="text-muted-foreground">แจ้งปัญหาที่ต้องการให้ซ่อมแซม</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Room Info */}
        {dashboard?.room && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Wrench className="h-4 w-4" />
                <span>ห้องที่แจ้งซ่อม: {dashboard.room.roomNumber}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Request Form */}
        <Card>
          <CardHeader>
            <CardTitle>รายละเอียดการแจ้งซ่อม</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Title */}
            <div>
              <Label htmlFor="title">หัวข้อ *</Label>
              <Input
                id="title"
                placeholder="ระบุหัวข้อ เช่น ก๊อกน้ำรั่ว"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Category */}
            <div>
              <Label htmlFor="category">หมวดหมู่ *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="เลือกหมวดหมู่" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
            <div>
              <Label htmlFor="priority">ความเร่งด่วน</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(priorityLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">รายละเอียด *</Label>
              <Textarea
                id="description"
                placeholder="อธิบายรายละเอียดของปัญหา"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Images */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              รูปประกอบ (สูงสุด 5 รูป)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
              {images.map((url, index) => (
                <div key={index} className="relative aspect-square">
                  <img
                    src={url}
                    alt={`Image ${index + 1}`}
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <div className="aspect-square border-2 border-dashed border-muted-foreground/25 rounded-lg flex items-center justify-center">
                  <span className="text-muted-foreground text-sm">+ เพิ่มรูป</span>
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              * ฟังก์ชันอัปโหลดรูปจะใช้งานได้เมื่อเชื่อมต่อกับ UploadThing
            </p>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex gap-4">
          <Link href="/tenant/maintenance" className="flex-1">
            <Button type="button" variant="outline" className="w-full">
              ยกเลิก
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={createRequest.isPending}
            className="flex-1"
          >
            {createRequest.isPending ? "กำลังส่ง..." : "แจ้งซ่อม"}
          </Button>
        </div>
      </form>
    </div>
  );
}
