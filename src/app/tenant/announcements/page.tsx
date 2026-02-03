"use client";

import { Megaphone, Pin, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnnouncements } from "@/hooks/api/use-announcements";
import { formatDate } from "@/lib/utils";

const categoryLabels: Record<string, string> = {
  GENERAL: "ทั่วไป",
  MAINTENANCE: "ซ่อมบำรุง",
  PAYMENT: "การชำระเงิน",
  EVENT: "กิจกรรม",
  EMERGENCY: "ฉุกเฉิน",
};

const priorityLabels: Record<string, string> = {
  LOW: "ต่ำ",
  MEDIUM: "ปานกลาง",
  HIGH: "สูง",
  URGENT: "ด่วน",
};

const categoryColors: Record<string, string> = {
  GENERAL: "bg-blue-100 text-blue-700",
  MAINTENANCE: "bg-amber-100 text-amber-700",
  PAYMENT: "bg-green-100 text-green-700",
  EVENT: "bg-purple-100 text-purple-700",
  EMERGENCY: "bg-red-100 text-red-700",
};

const priorityColors: Record<string, string> = {
  LOW: "bg-gray-100 text-gray-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default function TenantAnnouncementsPage() {
  const { data: announcements, isLoading } = useAnnouncements();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">ประกาศ</h1>
        <p className="text-muted-foreground">ประกาศจากทางหอพัก</p>
      </div>

      {/* Announcements List */}
      {announcements && announcements.length > 0 ? (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <Card
              key={announcement.id}
              className={announcement.isPinned ? "border-primary/50 bg-primary/5" : ""}
            >
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    {announcement.isPinned && (
                      <Pin className="h-4 w-4 text-primary fill-primary mt-1" />
                    )}
                    <div className="flex-1">
                      <h3 className="font-medium">{announcement.title}</h3>
                    </div>
                  </div>
                  <p className="text-muted-foreground">{announcement.content}</p>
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
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Megaphone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">ไม่มีประกาศ</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
