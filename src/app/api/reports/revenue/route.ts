import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/reports/revenue - Revenue report
export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!startDate || !endDate) {
      return NextResponse.json(
        { success: false, error: "Start date and end date are required" },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    // Get invoices in date range
    const invoices = await prisma.invoice.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end,
        },
      },
      include: {
        tenant: {
          include: {
            room: {
              select: {
                roomNumber: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Calculate summary
    const summary = {
      totalRevenue: 0,
      totalPaid: 0,
      totalPending: 0,
      totalOverdue: 0,
    };

    invoices.forEach((inv) => {
      const amount = Number(inv.totalAmount);
      summary.totalRevenue += amount;

      if (inv.status === "PAID") {
        summary.totalPaid += amount;
      } else if (inv.status === "PENDING" || inv.status === "PENDING_VERIFICATION") {
        summary.totalPending += amount;
      } else if (inv.status === "OVERDUE") {
        summary.totalOverdue += amount;
      }
    });

    // Group by room
    const byRoom: Record<string, { roomNumber: string; revenue: number; paid: number }> = {};
    invoices.forEach((inv) => {
      const roomNumber = inv.tenant?.room?.roomNumber || "Unknown";
      if (!byRoom[roomNumber]) {
        byRoom[roomNumber] = { roomNumber, revenue: 0, paid: 0 };
      }
      byRoom[roomNumber].revenue += Number(inv.totalAmount);
      if (inv.status === "PAID") {
        byRoom[roomNumber].paid += Number(inv.totalAmount);
      }
    });

    // Group by date (daily)
    const daily: Record<string, number> = {};
    invoices.forEach((inv) => {
      const date = inv.createdAt.toISOString().split("T")[0];
      if (!daily[date]) {
        daily[date] = 0;
      }
      daily[date] += Number(inv.totalAmount);
    });

    const dailyData = Object.entries(daily)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
      success: true,
      data: {
        period: {
          start: startDate,
          end: endDate,
        },
        summary,
        byRoom: Object.values(byRoom),
        daily: dailyData,
        invoices: invoices.map((inv) => ({
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          totalAmount: inv.totalAmount,
          status: inv.status,
          createdAt: inv.createdAt,
          roomNumber: inv.tenant?.room?.roomNumber,
        })),
      },
    });
  } catch (error) {
    console.error("GET /api/reports/revenue error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate revenue report" },
      { status: 500 }
    );
  }
}
