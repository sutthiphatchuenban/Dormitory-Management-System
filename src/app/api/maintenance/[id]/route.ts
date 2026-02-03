import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/maintenance/:id - Get maintenance request details
export async function GET(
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

    const { id } = await params;

    const maintenanceRequest = await prisma.maintenanceRequest.findUnique({
      where: { id },
      include: {
        room: {
          select: {
            roomNumber: true,
          },
        },
      },
    });

    if (!maintenanceRequest) {
      return NextResponse.json(
        { success: false, error: "Maintenance request not found" },
        { status: 404 }
      );
    }

    // TENANT can only view their own room's requests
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

    return NextResponse.json({
      success: true,
      data: { request: maintenanceRequest },
    });
  } catch (error) {
    console.error("GET /api/maintenance/:id error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch maintenance request" },
      { status: 500 }
    );
  }
}

// PUT /api/maintenance/:id - Update maintenance request
const updateMaintenanceSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  assignedTo: z.string().optional(),
  cost: z.number().min(0).optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
});

export async function PUT(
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

    // Only ADMIN and STAFF can update maintenance requests
    if (session.user.role === "TENANT") {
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

    const body = await request.json();
    const validatedFields = updateMaintenanceSchema.safeParse(body);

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

    const updateData: any = { ...validatedFields.data };

    // If status is COMPLETED, set completedAt
    if (validatedFields.data.status === "COMPLETED") {
      updateData.completedAt = new Date();
    }

    const updatedRequest = await prisma.maintenanceRequest.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: { request: updatedRequest },
    });
  } catch (error) {
    console.error("PUT /api/maintenance/:id error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update maintenance request" },
      { status: 500 }
    );
  }
}
