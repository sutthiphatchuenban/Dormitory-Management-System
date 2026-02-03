import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/tenant/dashboard - Get tenant dashboard data
export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only TENANT can access
    if (session.user.role !== "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden - Tenant only" },
        { status: 403 }
      );
    }

    // Get tenant data with room and contract
    const tenant = await prisma.tenant.findUnique({
      where: { userId: session.user.id },
      include: {
        room: true,
        contract: true,
        invoices: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: "Tenant not found" },
        { status: 404 }
      );
    }

    // Get config for rates
    const config = await prisma.dormitoryConfig.findFirst();

    // Get recent maintenance requests
    const maintenanceRequests = await prisma.maintenanceRequest.findMany({
      where: { roomId: tenant.roomId || undefined },
      orderBy: { createdAt: "desc" },
      take: 3,
    });

    // Get recent announcements
    const announcements = await prisma.announcement.findMany({
      where: {
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: new Date() } },
        ],
      },
      orderBy: [
        { isPinned: "desc" },
        { createdAt: "desc" },
      ],
      take: 3,
    });

    return NextResponse.json({
      success: true,
      data: {
        tenant: {
          id: tenant.id,
          idCardNumber: tenant.idCardNumber,
          emergencyContact: tenant.emergencyContact,
          emergencyPhone: tenant.emergencyPhone,
        },
        room: tenant.room,
        contract: tenant.contract,
        currentInvoice: tenant.invoices[0] || null,
        config: {
          waterRate: config?.waterRate || 18,
          electricRate: config?.electricRate || 8,
          bankName: config?.bankName,
          accountNumber: config?.accountNumber,
          accountName: config?.accountName,
        },
        maintenanceRequests,
        announcements,
      },
    });
  } catch (error) {
    console.error("GET /api/tenant/dashboard error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}
