import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Helper to convert data to CSV
function convertToCSV(data: any[], headers: string[]): string {
  const csvRows = [];
  csvRows.push(headers.join(","));

  for (const row of data) {
    const values = headers.map((header) => {
      const value = row[header] ?? "";
      // Escape quotes and wrap in quotes if contains comma
      const escaped = String(value).replace(/"/g, '""');
      return escaped.includes(",") ? `"${escaped}"` : escaped;
    });
    csvRows.push(values.join(","));
  }

  return csvRows.join("\n");
}

// GET /api/reports/export - Export report to CSV
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only ADMIN and STAFF can export reports
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const format = searchParams.get("format") || "csv";

    if (!type) {
      return NextResponse.json(
        { success: false, error: "Report type is required" },
        { status: 400 }
      );
    }

    let csvContent = "";
    let filename = "";

    if (type === "revenue") {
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
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      });

      const data = invoices.map((inv) => ({
        invoiceNumber: inv.invoiceNumber,
        month: inv.month,
        year: inv.year,
        roomNumber: inv.tenant?.room?.roomNumber || "-",
        tenantName: inv.tenant
          ? `${inv.tenant.user.firstName} ${inv.tenant.user.lastName}`
          : "-",
        roomPrice: inv.roomPrice,
        waterUsage: inv.waterUsage,
        waterAmount: inv.waterAmount,
        electricUsage: inv.electricUsage,
        electricAmount: inv.electricAmount,
        additionalFees: inv.additionalFees,
        discount: inv.discount,
        totalAmount: inv.totalAmount,
        status: inv.status,
        dueDate: inv.dueDate.toISOString().split("T")[0],
        createdAt: inv.createdAt.toISOString().split("T")[0],
      }));

      const headers = [
        "invoiceNumber",
        "month",
        "year",
        "roomNumber",
        "tenantName",
        "roomPrice",
        "waterUsage",
        "waterAmount",
        "electricUsage",
        "electricAmount",
        "additionalFees",
        "discount",
        "totalAmount",
        "status",
        "dueDate",
        "createdAt",
      ];

      csvContent = convertToCSV(data, headers);
      filename = `revenue-report-${startDate}-to-${endDate}.csv`;
    } else if (type === "utilities") {
      const month = parseInt(searchParams.get("month") || "");
      const year = parseInt(searchParams.get("year") || "");

      if (!month || !year) {
        return NextResponse.json(
          { success: false, error: "Month and year are required" },
          { status: 400 }
        );
      }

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

      const data = invoices.map((inv) => ({
        roomNumber: inv.tenant?.room?.roomNumber || "-",
        waterPrevious: inv.waterPrevious,
        waterCurrent: inv.waterCurrent,
        waterUsage: inv.waterUsage,
        waterAmount: inv.waterAmount,
        electricPrevious: inv.electricPrevious,
        electricCurrent: inv.electricCurrent,
        electricUsage: inv.electricUsage,
        electricAmount: inv.electricAmount,
        totalAmount: inv.totalAmount,
      }));

      const headers = [
        "roomNumber",
        "waterPrevious",
        "waterCurrent",
        "waterUsage",
        "waterAmount",
        "electricPrevious",
        "electricCurrent",
        "electricUsage",
        "electricAmount",
        "totalAmount",
      ];

      csvContent = convertToCSV(data, headers);
      filename = `utilities-report-${month}-${year}.csv`;
    } else {
      return NextResponse.json(
        { success: false, error: "Invalid report type" },
        { status: 400 }
      );
    }

    // Return CSV as downloadable file
    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("GET /api/reports/export error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to export report" },
      { status: 500 }
    );
  }
}
