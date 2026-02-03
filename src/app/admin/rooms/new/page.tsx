"use client";

import { RoomForm } from "../room-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NewRoomPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">เพิ่มห้องใหม่</h1>
        <p className="text-muted-foreground">
          เพิ่มห้องพักใหม่เข้าสู่ระบบ
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>ข้อมูลห้อง</CardTitle>
          <CardDescription>
            กรอกข้อมูลห้องพักที่ต้องการเพิ่ม
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RoomForm />
        </CardContent>
      </Card>
    </div>
  );
}
