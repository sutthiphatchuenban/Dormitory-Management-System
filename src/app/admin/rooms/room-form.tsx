"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateRoom, useUpdateRoom } from "@/hooks/api/use-rooms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import type { Room } from "@prisma/client";

interface RoomFormData {
  roomNumber: string;
  floor: number;
  type: "STANDARD" | "DELUXE" | "SUITE";
  basePrice: number;
  size?: number;
  status: "AVAILABLE" | "OCCUPIED" | "MAINTENANCE" | "RESERVED";
  amenities: string[];
  description: string;
}

const amenitiesList = [
  { id: "AC", label: "แอร์" },
  { id: "TV", label: "ทีวี" },
  { id: "Fridge", label: "ตู้เย็น" },
  { id: "WiFi", label: "WiFi" },
  { id: "WaterHeater", label: "เครื่องทำน้ำอุ่น" },
  { id: "Microwave", label: "ไมโครเวฟ" },
  { id: "ExtraBed", label: "เตียงเสริม" },
];

interface RoomFormProps {
  room?: Room;
  isEditing?: boolean;
}

export function RoomForm({ room, isEditing = false }: RoomFormProps) {
  const router = useRouter();
  const createRoom = useCreateRoom();
  const updateRoom = useUpdateRoom(room?.id || "");

  const [formData, setFormData] = useState<RoomFormData>({
    roomNumber: "",
    floor: 1,
    type: "STANDARD",
    basePrice: 3500,
    status: "AVAILABLE",
    amenities: [],
    description: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof RoomFormData, string>>>({});

  useEffect(() => {
    if (room && isEditing) {
      setFormData({
        roomNumber: room.roomNumber,
        floor: room.floor,
        type: room.type,
        basePrice: Number(room.basePrice),
        size: room.size || undefined,
        status: room.status,
        amenities: room.amenities || [],
        description: room.description || "",
      });
    }
  }, [room, isEditing]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof RoomFormData, string>> = {};

    if (!formData.roomNumber.trim()) {
      newErrors.roomNumber = "กรุณากรอกเลขห้อง";
    }
    if (formData.floor < 1) {
      newErrors.floor = "กรุณากรอกชั้น";
    }
    if (formData.basePrice <= 0) {
      newErrors.basePrice = "ราคาต้องมากกว่า 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    try {
      if (isEditing && room) {
        await updateRoom.mutateAsync(formData);
        toast.success("แก้ไขห้องสำเร็จ");
        router.push(`/admin/rooms/${room.id}`);
      } else {
        await createRoom.mutateAsync(formData);
        toast.success("เพิ่มห้องสำเร็จ");
        router.push("/admin/rooms");
      }
      router.refresh();
    } catch {
      toast.error(isEditing ? "ไม่สามารถแก้ไขห้องได้" : "ไม่สามารถเพิ่มห้องได้");
    }
  };

  const handleChange = (field: keyof RoomFormData, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const toggleAmenity = (amenityId: string) => {
    const currentAmenities = formData.amenities;
    const newAmenities = currentAmenities.includes(amenityId)
      ? currentAmenities.filter((a) => a !== amenityId)
      : [...currentAmenities, amenityId];
    handleChange("amenities", newAmenities);
  };

  const isLoading = createRoom.isPending || updateRoom.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Room Number */}
        <div className="space-y-2">
          <Label htmlFor="roomNumber">
            เลขห้อง <span className="text-red-500">*</span>
          </Label>
          <Input
            id="roomNumber"
            placeholder="101"
            value={formData.roomNumber}
            onChange={(e) => handleChange("roomNumber", e.target.value)}
            disabled={isEditing || isLoading}
          />
          {errors.roomNumber && (
            <p className="text-sm text-red-500">{errors.roomNumber}</p>
          )}
        </div>

        {/* Floor */}
        <div className="space-y-2">
          <Label htmlFor="floor">
            ชั้น <span className="text-red-500">*</span>
          </Label>
          <Input
            id="floor"
            type="number"
            min={1}
            value={formData.floor}
            onChange={(e) => handleChange("floor", Number(e.target.value))}
            disabled={isLoading}
          />
          {errors.floor && (
            <p className="text-sm text-red-500">{errors.floor}</p>
          )}
        </div>

        {/* Type */}
        <div className="space-y-2">
          <Label htmlFor="type">
            ประเภทห้อง <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.type}
            onValueChange={(value) =>
              handleChange("type", value as RoomFormData["type"])
            }
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="เลือกประเภท" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="STANDARD">มาตรฐาน</SelectItem>
              <SelectItem value="DELUXE">ดีลักซ์</SelectItem>
              <SelectItem value="SUITE">สวีท</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="space-y-2">
          <Label htmlFor="status">
            สถานะ <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.status}
            onValueChange={(value) =>
              handleChange("status", value as RoomFormData["status"])
            }
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="เลือกสถานะ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AVAILABLE">ว่าง</SelectItem>
              <SelectItem value="OCCUPIED">ไม่ว่าง</SelectItem>
              <SelectItem value="MAINTENANCE">ซ่อมบำรุง</SelectItem>
              <SelectItem value="RESERVED">จอง</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Base Price */}
        <div className="space-y-2">
          <Label htmlFor="basePrice">
            ราคาเช่า (บาท/เดือน) <span className="text-red-500">*</span>
          </Label>
          <Input
            id="basePrice"
            type="number"
            min={0}
            step={100}
            value={formData.basePrice}
            onChange={(e) => handleChange("basePrice", Number(e.target.value))}
            disabled={isLoading}
          />
          {errors.basePrice && (
            <p className="text-sm text-red-500">{errors.basePrice}</p>
          )}
        </div>

        {/* Size */}
        <div className="space-y-2">
          <Label htmlFor="size">ขนาด (ตร.ม.)</Label>
          <Input
            id="size"
            type="number"
            min={0}
            step={0.5}
            placeholder="25"
            value={formData.size || ""}
            onChange={(e) =>
              handleChange(
                "size",
                e.target.value === "" ? undefined : Number(e.target.value)
              )
            }
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-2">
        <Label>สิ่งอำนวยความสะดวก</Label>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {amenitiesList.map((amenity) => (
            <div
              key={amenity.id}
              className="flex flex-row items-center space-x-3"
            >
              <Checkbox
                id={amenity.id}
                checked={formData.amenities.includes(amenity.id)}
                onCheckedChange={() => toggleAmenity(amenity.id)}
                disabled={isLoading}
              />
              <Label htmlFor={amenity.id} className="font-normal">
                {amenity.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">รายละเอียดเพิ่มเติม</Label>
        <Textarea
          id="description"
          placeholder="รายละเอียดห้อง..."
          rows={4}
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          disabled={isLoading}
        />
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-4">
        <Button type="submit" disabled={isLoading}>
          {isLoading
            ? isEditing
              ? "กำลังบันทึก..."
              : "กำลังเพิ่ม..."
            : isEditing
            ? "บันทึกการเปลี่ยนแปลง"
            : "เพิ่มห้อง"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          ยกเลิก
        </Button>
      </div>
    </form>
  );
}
