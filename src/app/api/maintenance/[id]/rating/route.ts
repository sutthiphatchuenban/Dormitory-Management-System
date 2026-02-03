import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// POST /api/maintenance/:id/rating - Tenant rate completed maintenance
const ratingSchema = z.object({
  rating: z.number().int().min(1).max(5),
  feedback: z.string().optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only TENANT can rate (or ADMIN/STAFF on behalf)
    if (session.user.role !== "TENANT" && session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const maintenanceRequest = await prisma.maintenanceRequest.findUnique({
      where: { id },
    });

    if (!maintenanceRequest) {
      return NextResponse.json(
        { success: false, error: "Maintenance request not found" },
        { status: 404 }
      );
    }

    // TENANT can only rate their own room's requests
    if (session.user.role === "TENANT") {
      const tenant = await prisma.tenant.findFirst({
        where: { userId: session.user.id },
      });
      if (!tenant || tenant.roomId !== maintenanceRequest.roomId) {
        return NextResponse.json(
          { success: false, error: "Forbidden" },
          { status: 403 }
        );
      }
    }

    // Can only rate COMPLETED requests
    if (maintenanceRequest.status !== "COMPLETED") {
      return NextResponse.json(
        { success: false, error: "Can only rate completed requests" },
        { status: 400 }
      );
    }

    // Check if already rated
    if (maintenanceRequest.rating !== null) {
      return NextResponse.json(
        { success: false, error: "Already rated" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedFields = ratingSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: validatedFields.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const { rating, feedback } = validatedFields.data;

    const updatedRequest = await prisma.maintenanceRequest.update({
      where: { id },
      data: {
        rating,
        feedback,
      },
    });

    return NextResponse.json({
      success: true,
      data: { request: updatedRequest },
    });
  } catch (error) {
    console.error("POST /api/maintenance/:id/rating error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit rating" },
      { status: 500 }
    );
  }
}
