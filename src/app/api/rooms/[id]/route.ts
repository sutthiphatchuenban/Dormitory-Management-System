import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/rooms/:id - Get room details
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

    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        tenant: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
              },
            },
            contract: {
              select: {
                id: true,
                startDate: true,
                endDate: true,
                status: true,
              },
            },
          },
        },
        maintenanceReqs: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            title: true,
            status: true,
            createdAt: true,
            cost: true,
          },
        },
      },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { room },
    });
  } catch (error) {
    console.error("GET /api/rooms/:id error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch room" },
      { status: 500 }
    );
  }
}

// PUT /api/rooms/:id - Update room
const updateRoomSchema = z.object({
  roomNumber: z.string().min(1).optional(),
  floor: z.number().int().min(1).optional(),
  type: z.enum(["STANDARD", "DELUXE", "SUITE"]).optional(),
  basePrice: z.number().positive().optional(),
  size: z.number().positive().optional().nullable(),
  amenities: z.array(z.string()).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(["AVAILABLE", "OCCUPIED", "MAINTENANCE", "RESERVED"]).optional(),
  images: z.array(z.string()).optional(),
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

    // Only ADMIN and STAFF can update rooms
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const validated = updateRoomSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: validated.error.issues },
        { status: 400 }
      );
    }

    // Check if room exists
    const existing = await prisma.room.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404 }
      );
    }

    // Check if room number is being changed and already exists
    if (validated.data.roomNumber && validated.data.roomNumber !== existing.roomNumber) {
      const duplicate = await prisma.room.findUnique({
        where: { roomNumber: validated.data.roomNumber },
      });

      if (duplicate) {
        return NextResponse.json(
          { success: false, error: "Room number already exists" },
          { status: 409 }
        );
      }
    }

    const room = await prisma.room.update({
      where: { id },
      data: validated.data,
    });

    return NextResponse.json({
      success: true,
      data: { room },
    });
  } catch (error) {
    console.error("PUT /api/rooms/:id error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update room" },
      { status: 500 }
    );
  }
}

// DELETE /api/rooms/:id - Delete room
export async function DELETE(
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

    // Only ADMIN can delete rooms
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Check if room exists
    const existing = await prisma.room.findUnique({
      where: { id },
      include: {
        tenant: true,
        maintenanceReqs: true,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404 }
      );
    }

    // Check if room has tenant history
    if (existing.tenant || existing.maintenanceReqs.length > 0) {
      return NextResponse.json(
        { success: false, error: "Cannot delete room with history. Consider changing status to maintenance instead." },
        { status: 409 }
      );
    }

    await prisma.room.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Room deleted successfully",
    });
  } catch (error) {
    console.error("DELETE /api/rooms/:id error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete room" },
      { status: 500 }
    );
  }
}
