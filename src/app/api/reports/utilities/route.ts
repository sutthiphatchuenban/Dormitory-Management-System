import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/reports/utilities - Utilities usage report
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
    const month = parseInt(searchParams.get("month") || "");
    const year = parseInt(searchParams.get("year") || "");

    if (!month || !year) {
      return NextResponse.json(
        { success: false, error: "Month and year are required" },
        { status: 400 }
      );
    }

    // Get config for rates
    const config = await prisma.dormitoryConfig.findFirst();
    if (!config) {
      return NextResponse.json(
        { success: false, error: "Dormitory config not found" },
        { status: 500 }
      );
    }

    // Get invoices for the month
    const invoices = await prisma.invoice.findMany({
      where: {
        month,
        year,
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
    });

    // Calculate water stats
    let totalWaterUsage = 0;
    let totalWaterAmount = 0;
    let highestWaterUsage = { roomNumber: "", usage: 0 };

    // Calculate electric stats
    let totalElectricUsage = 0;
    let totalElectricAmount = 0;
    let highestElectricUsage = { roomNumber: "", usage: 0 };

    invoices.forEach((inv) => {
      // Water
      totalWaterUsage += inv.waterUsage;
      totalWaterAmount += Number(inv.waterAmount);
      if (inv.waterUsage > highestWaterUsage.usage) {
        highestWaterUsage = {
          roomNumber: inv.tenant?.room?.roomNumber || "Unknown",
          usage: inv.waterUsage,
        };
      }

      // Electric
      totalElectricUsage += inv.electricUsage;
      totalElectricAmount += Number(inv.electricAmount);
      if (inv.electricUsage > highestElectricUsage.usage) {
        highestElectricUsage = {
          roomNumber: inv.tenant?.room?.roomNumber || "Unknown",
          usage: inv.electricUsage,
        };
      }
    });

    const roomCount = invoices.length || 1;

    return NextResponse.json({
      success: true,
      data: {
        month,
        year,
        water: {
          totalUsage: totalWaterUsage,
          totalAmount: totalWaterAmount,
          averagePerRoom: totalWaterUsage / roomCount,
          highestUsage: highestWaterUsage,
          rate: Number(config.waterRate),
        },
        electric: {
          totalUsage: totalElectricUsage,
          totalAmount: totalElectricAmount,
          averagePerRoom: totalElectricUsage / roomCount,
          highestUsage: highestElectricUsage,
          rate: Number(config.electricRate),
        },
        byRoom: invoices.map((inv) => ({
          roomNumber: inv.tenant?.room?.roomNumber || "Unknown",
          waterUsage: inv.waterUsage,
          waterAmount: inv.waterAmount,
          electricUsage: inv.electricUsage,
          electricAmount: inv.electricAmount,
        })),
      },
    });
  } catch (error) {
    console.error("GET /api/reports/utilities error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate utilities report" },
      { status: 500 }
    );
  }
}
