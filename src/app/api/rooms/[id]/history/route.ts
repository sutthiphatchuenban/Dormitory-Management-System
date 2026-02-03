import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/rooms/:id/history - Get room tenant history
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

    // Check if room exists
    const room = await prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404 }
      );
    }

    // Get all tenants who have stayed in this room
    // Since we don't have a separate history table, we'll get archived contracts
    // For now, return current tenant if exists
    const currentTenant = await prisma.tenant.findFirst({
      where: { roomId: id },
      include: {
        user: {
          select: {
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
            depositAmount: true,
          },
        },
        invoices: {
          orderBy: { createdAt: "desc" },
          take: 6,
          select: {
            id: true,
            month: true,
            year: true,
            totalAmount: true,
            status: true,
            paidAt: true,
          },
        },
      },
    });

    // Also get past tenants with terminated contracts
    const pastTenants = await prisma.tenant.findMany({
      where: {
        roomId: null, // Tenants no longer assigned to any room
        contract: {
          status: "TERMINATED",
        },
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        contract: {
          select: {
            startDate: true,
            endDate: true,
            status: true,
          },
        },
      },
      take: 10,
    });

    return NextResponse.json({
      success: true,
      data: {
        current: currentTenant,
        history: pastTenants,
      },
    });
  } catch (error) {
    console.error("GET /api/rooms/:id/history error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch room history" },
      { status: 500 }
    );
  }
}
