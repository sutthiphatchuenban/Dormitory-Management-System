import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Room statistics
    const roomsStats = await prisma.room.groupBy({
      by: ["status"],
      _count: { id: true },
    });

    // Tenant statistics
    const totalTenants = await prisma.tenant.count();
    const activeTenants = await prisma.tenant.count({
      where: {
        contract: {
          status: "ACTIVE",
        },
      },
    });

    // Invoice statistics for this month
    const totalInvoicesAgg = await prisma.invoice.aggregate({
      where: {
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      },
      _sum: {
        totalAmount: true,
      },
    });

    const paidInvoicesAgg = await prisma.invoice.aggregate({
      where: {
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        status: "PAID",
      },
      _sum: {
        totalAmount: true,
      },
    });

    const pendingInvoicesAgg = await prisma.invoice.aggregate({
      where: {
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        status: { in: ["PENDING", "PENDING_VERIFICATION"] },
      },
      _sum: {
        totalAmount: true,
      },
    });

    const pendingInvoicesCount = await prisma.invoice.count({
      where: {
        status: { in: ["PENDING", "PENDING_VERIFICATION"] },
      },
    });

    // Maintenance statistics
    const pendingMaintenance = await prisma.maintenanceRequest.count({
      where: { status: "PENDING" },
    });

    const inProgressMaintenance = await prisma.maintenanceRequest.count({
      where: { status: "IN_PROGRESS" },
    });

    const completedMaintenance = await prisma.maintenanceRequest.count({
      where: {
        status: "COMPLETED",
        completedAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    // Expiring contracts (within 30 days)
    const expiringContracts = await prisma.contract.count({
      where: {
        status: "ACTIVE",
        endDate: {
          lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        },
      },
    });

    // Process room stats
    const roomCounts = roomsStats.reduce(
      (acc, curr) => ({
        ...acc,
        [curr.status.toLowerCase()]: curr._count.id,
      }),
      { available: 0, occupied: 0, maintenance: 0, reserved: 0 }
    );

    return NextResponse.json({
      success: true,
      data: {
        rooms: {
          total: Object.values(roomCounts).reduce((a, b) => a + b, 0),
          ...roomCounts,
        },
        tenants: {
          total: totalTenants,
          active: activeTenants,
          expiringSoon: expiringContracts,
        },
        invoices: {
          thisMonth: {
            total: Number(totalInvoicesAgg._sum.totalAmount || 0),
            paid: Number(paidInvoicesAgg._sum.totalAmount || 0),
            pending: Number(pendingInvoicesAgg._sum.totalAmount || 0),
            overdue: 0,
          },
          pendingCount: pendingInvoicesCount,
        },
        maintenance: {
          pending: pendingMaintenance,
          inProgress: inProgressMaintenance,
          completedThisMonth: completedMaintenance,
        },
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
