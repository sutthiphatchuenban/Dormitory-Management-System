import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/reports/occupancy - Occupancy statistics
export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only ADMIN and STAFF can view reports
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    // Get all rooms
    const rooms = await prisma.room.findMany({
      include: {
        tenant: {
          include: {
            contract: true,
          },
        },
      },
    });

    const totalRooms = rooms.length;
    const available = rooms.filter((r) => r.status === "AVAILABLE").length;
    const occupied = rooms.filter((r) => r.status === "OCCUPIED").length;
    const maintenance = rooms.filter((r) => r.status === "MAINTENANCE").length;
    const reserved = rooms.filter((r) => r.status === "RESERVED").length;

    const occupancyRate = totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0;

    // Group by floor
    const byFloor: Record<number, { floor: number; total: number; occupied: number }> = {};
    rooms.forEach((room) => {
      if (!byFloor[room.floor]) {
        byFloor[room.floor] = { floor: room.floor, total: 0, occupied: 0 };
      }
      byFloor[room.floor].total++;
      if (room.status === "OCCUPIED") {
        byFloor[room.floor].occupied++;
      }
    });

    // Group by room type
    const byType: Record<string, { type: string; total: number; occupied: number }> = {};
    rooms.forEach((room) => {
      if (!byType[room.type]) {
        byType[room.type] = { type: room.type, total: 0, occupied: 0 };
      }
      byType[room.type].total++;
      if (room.status === "OCCUPIED") {
        byType[room.type].occupied++;
      }
    });

    // Get expiring contracts (within 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const expiringContracts = await prisma.contract.count({
      where: {
        status: "ACTIVE",
        endDate: {
          lte: thirtyDaysFromNow,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        totalRooms,
        available,
        occupied,
        maintenance,
        reserved,
        occupancyRate,
        byFloor: Object.values(byFloor).sort((a, b) => a.floor - b.floor),
        byType: Object.values(byType),
        expiringSoon: expiringContracts,
      },
    });
  } catch (error) {
    console.error("GET /api/reports/occupancy error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate occupancy report" },
      { status: 500 }
    );
  }
}
