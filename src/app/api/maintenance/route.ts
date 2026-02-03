import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/maintenance - List all maintenance requests
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const roomId = searchParams.get("roomId");

    const where: any = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (roomId) where.roomId = roomId;

    // TENANT can only see their own room's requests
    if (session.user.role === "TENANT") {
      const tenant = await prisma.tenant.findFirst({
        where: { userId: session.user.id },
      });
      if (tenant?.roomId) {
        where.roomId = tenant.roomId;
      } else {
        return NextResponse.json({
          success: true,
          data: { requests: [] },
        });
      }
    }

    const requests = await prisma.maintenanceRequest.findMany({
      where,
      include: {
        room: {
          select: {
            roomNumber: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: { requests },
    });
  } catch (error) {
    console.error("GET /api/maintenance error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch maintenance requests" },
      { status: 500 }
    );
  }
}

// POST /api/maintenance - Create maintenance request
const createMaintenanceSchema = z.object({
  title: z.string().min(1, "กรุณาระบุหัวข้อ"),
  description: z.string().min(1, "กรุณาระบุรายละเอียด"),
  category: z.enum(["PLUMBING", "ELECTRICAL", "APPLIANCE", "FURNITURE", "STRUCTURAL", "CLEANING", "OTHER"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  images: z.array(z.string()).optional(),
});

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedFields = createMaintenanceSchema.safeParse(body);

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

    const { title, description, category, priority, images } = validatedFields.data;

    let roomId: string | undefined;
    let tenantId: string | undefined;

    // For TENANT, auto-detect room
    if (session.user.role === "TENANT") {
      const tenant = await prisma.tenant.findFirst({
        where: { userId: session.user.id },
      });
      if (!tenant || !tenant.roomId) {
        return NextResponse.json(
          { success: false, error: "Tenant has no assigned room" },
          { status: 400 }
        );
      }
      roomId = tenant.roomId;
      tenantId = tenant.id;
    } else {
      // ADMIN/STAFF must provide roomId
      roomId = body.roomId;
      if (!roomId) {
        return NextResponse.json(
          { success: false, error: "Room ID is required" },
          { status: 400 }
        );
      }
      // Find tenant for the room
      const tenant = await prisma.tenant.findFirst({
        where: { roomId },
      });
      tenantId = tenant?.id;
    }

    const maintenanceRequest = await prisma.maintenanceRequest.create({
      data: {
        title,
        description,
        category,
        priority,
        images: images || [],
        roomId,
        requestedBy: session.user.id,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: { request: maintenanceRequest },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/maintenance error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create maintenance request" },
      { status: 500 }
    );
  }
}
