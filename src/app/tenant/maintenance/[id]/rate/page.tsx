"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Star, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useMaintenanceRequest, useSubmitMaintenanceRating } from "@/hooks/api/use-maintenance";
import { toast } from "sonner";

export default function RateMaintenancePage() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id as string;

  const { data: request, isLoading } = useMaintenanceRequest(requestId);
  const rateMutation = useSubmitMaintenanceRating(requestId);

  const [rating, setRating] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>("");
  const [hoverRating, setHoverRating] = useState<number>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error("กรุณาให้คะแนน");
      return;
    }

    try {
      await rateMutation.mutateAsync({ rating, feedback });
      toast.success("ให้คะแนนสำเร็จ");
      router.push("/tenant/maintenance");
    } catch (error) {
      toast.error("ไม่สามารถให้คะแนนได้");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">ไม่พบข้อมูลการแจ้งซ่อม</p>
        <Link href="/tenant/maintenance">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            กลับไปหน้ารายการ
          </Button>
        </Link>
      </div>
    );
  }

  // Only allow rating for completed requests
  if (request.status !== "COMPLETED") {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">สามารถให้คะแนนได้เมื่องานเสร็จสิ้นแล้วเท่านั้น</p>
        <Link href="/tenant/maintenance">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            กลับไปหน้ารายการ
          </Button>
        </Link>
      </div>
    );
  }

  // Already rated
  if (request.rating) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/tenant/maintenance">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">ให้คะแนนการซ่อม</h1>
        </div>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-medium text-green-800">ให้คะแนนแล้ว</p>
                <p className="text-sm text-green-600">
                  คุณได้ให้คะแนน {request.rating} ดาว
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
          <h1 className="text-2xl font-bold">ให้คะแนนการซ่อม</h1>
          <p className="text-muted-foreground">{request.title}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Rating */}
        <Card>
          <CardHeader>
            <CardTitle>คะแนนความพึงพอใจ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-10 w-10 ${
                      star <= (hoverRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground">
              {rating === 1 && "ไม่พอใจมาก"}
              {rating === 2 && "ไม่พอใจ"}
              {rating === 3 && "พอใจปานกลาง"}
              {rating === 4 && "พอใจ"}
              {rating === 5 && "พอใจมาก"}
            </p>
          </CardContent>
        </Card>

        {/* Feedback */}
        <Card>
          <CardHeader>
            <CardTitle>ความคิดเห็นเพิ่มเติม</CardTitle>
          </CardHeader>
          <CardContent>
            <Label htmlFor="feedback">แสดงความคิดเห็น (optional)</Label>
            <Textarea
              id="feedback"
              placeholder="แสดงความคิดเห็นเกี่ยวกับการซ่อม"
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="mt-2"
            />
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
            disabled={rateMutation.isPending || rating === 0}
            className="flex-1"
          >
            {rateMutation.isPending ? "กำลังส่ง..." : "ให้คะแนน"}
          </Button>
        </div>
      </form>
    </div>
  );
}
