"use client";

import { useState, useEffect } from "react";
import { User, Mail, Phone, CreditCard, UserCircle, Save, Edit2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useTenantDashboard } from "@/hooks/api/use-tenant-dashboard";
import { useUpdateTenantProfile } from "@/hooks/api/use-tenant-profile";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

export default function TenantProfilePage() {
  const { user } = useAuth();
  const { data: dashboard, isLoading } = useTenantDashboard();
  const updateProfile = useUpdateTenantProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [phone, setPhone] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");

  // Populate form when data is loaded
  useEffect(() => {
    if (dashboard?.tenant) {
      setPhone((user as any)?.phone || "");
      setEmergencyContact(dashboard.tenant.emergencyContact || "");
      setEmergencyPhone(dashboard.tenant.emergencyPhone || "");
    }
  }, [dashboard, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await updateProfile.mutateAsync({
        phone: phone || null,
        emergencyContact: emergencyContact || null,
        emergencyPhone: emergencyPhone || null,
      });
      toast.success("บันทึกข้อมูลสำเร็จ");
      setIsEditing(false);
    } catch (error) {
      toast.error("ไม่สามารถบันทึกข้อมูลได้");
    }
  };

  const handleCancel = () => {
    // Reset to original values
    if (dashboard?.tenant) {
      setPhone((user as any)?.phone || "");
      setEmergencyContact(dashboard.tenant.emergencyContact || "");
      setEmergencyPhone(dashboard.tenant.emergencyPhone || "");
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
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
          <h1 className="text-2xl font-bold">โปรไฟล์</h1>
          <p className="text-muted-foreground">ข้อมูลส่วนตัวของคุณ</p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)} variant="outline">
            <Edit2 className="h-4 w-4 mr-2" />
            แก้ไข
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              <X className="h-4 w-4 mr-2" />
              ยกเลิก
            </Button>
            <Button onClick={handleSubmit} disabled={updateProfile.isPending}>
              <Save className="h-4 w-4 mr-2" />
              {updateProfile.isPending ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Profile Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="text-center sm:text-left">
                <h2 className="text-xl font-bold">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-muted-foreground">{user?.email}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  ผู้เช่า
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              ข้อมูลส่วนตัว
            </CardTitle>
            <CardDescription>ข้อมูลพื้นฐานของคุณ</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <UserCircle className="h-4 w-4" />
                  ชื่อ
                </label>
                <Input value={user?.firstName || ""} disabled className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <UserCircle className="h-4 w-4" />
                  นามสกุล
                </label>
                <Input value={user?.lastName || ""} disabled className="mt-1" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Mail className="h-4 w-4" />
                อีเมล
              </label>
              <Input value={user?.email || ""} disabled className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Phone className="h-4 w-4" />
                เบอร์โทรศัพท์
              </label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={!isEditing}
                placeholder="ระบุเบอร์โทรศัพท์"
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tenant Information */}
        {dashboard?.tenant && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                ข้อมูลผู้เช่า
              </CardTitle>
              <CardDescription>ข้อมูลเพิ่มเติมสำหรับผู้เช่า</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  เลขบัตรประชาชน
                </label>
                <Input
                  value={dashboard.tenant.idCardNumber || "-"}
                  disabled
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    ผู้ติดต่อฉุกเฉิน
                  </label>
                  <Input
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    disabled={!isEditing}
                    placeholder="ระบุชื่อผู้ติดต่อฉุกเฉิน"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    เบอร์โทรผู้ติดต่อฉุกเฉิน
                  </label>
                  <Input
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    disabled={!isEditing}
                    placeholder="ระบุเบอร์โทรผู้ติดต่อฉุกเฉิน"
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Room Information */}
        {dashboard?.room && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                ข้อมูลห้องพัก
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">ห้อง</label>
                  <Input value={dashboard.room.roomNumber} disabled className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">ชั้น</label>
                  <Input value={`ชั้น ${dashboard.room.floor}`} disabled className="mt-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </form>

      {!isEditing && (
        <p className="text-sm text-muted-foreground text-center">
          หากต้องการแก้ไขข้อมูลอื่นๆ กรุณาติดต่อเจ้าหน้าที่
        </p>
      )}
    </div>
  );
}
