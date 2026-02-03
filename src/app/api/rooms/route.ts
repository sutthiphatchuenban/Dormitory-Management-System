import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/rooms - List all rooms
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
    const floor = searchParams.get("floor");
    const type = searchParams.get("type");
    const search = searchParams.get("search");

    const where: any = {};

    if (status) where.status = status;
    if (floor) where.floor = parseInt(floor);
    if (type) where.type = type;
    if (search) {
      where.roomNumber = { contains: search, mode: "insensitive" };
    }

    const rooms = await prisma.room.findMany({
      where,
      include: {
        tenant: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            contract: {
              select: {
                endDate: true,
              },
            },
          },
        },
      },
      orderBy: [
        { floor: "asc" },
        { roomNumber: "asc" },
      ],
    });

    return NextResponse.json({
      success: true,
      data: { rooms },
    });
  } catch (error) {
    console.error("GET /api/rooms error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch rooms" },
      { status: 500 }
    );
  }
}

// POST /api/rooms - Create new room
const createRoomSchema = z.object({
  roomNumber: z.string().min(1),
  floor: z.number().int().min(1),
  type: z.enum(["STANDARD", "DELUXE", "SUITE"]),
  basePrice: z.number().positive(),
  size: z.number().positive().optional(),
  amenities: z.array(z.string()).optional(),
  description: z.string().optional(),
  status: z.enum(["AVAILABLE", "OCCUPIED", "MAINTENANCE", "RESERVED"]).optional(),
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

    // Only ADMIN and STAFF can create rooms
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validated = createRoomSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: validated.error.issues },
        { status: 400 }
      );
    }

    // Check if room number already exists
    const existing = await prisma.room.findUnique({
      where: { roomNumber: validated.data.roomNumber },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "Room number already exists" },
        { status: 409 }
      );
    }

    const room = await prisma.room.create({
      data: validated.data,
    });

    return NextResponse.json(
      { success: true, data: { room } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/rooms error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create room" },
      { status: 500 }
    );
  }
}
