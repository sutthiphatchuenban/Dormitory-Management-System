import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/invoices/generate - Preview invoice generation
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only ADMIN and STAFF can preview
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

    // Get config
    const config = await prisma.dormitoryConfig.findFirst();
    if (!config) {
      return NextResponse.json(
        { success: false, error: "Dormitory config not found" },
        { status: 500 }
      );
    }

    // Get active tenants with rooms
    const tenants = await prisma.tenant.findMany({
      where: {
        roomId: { not: null },
        contract: { status: "ACTIVE" },
      },
      include: {
        user: {
          select: { firstName: true, lastName: true },
        },
        room: true,
      },
    });

    // Get previous invoices for meter readings
    const previousInvoices = await prisma.invoice.findMany({
      where: {
        tenantId: { in: tenants.map((t) => t.id) },
        OR: [
          { year: { lt: year } },
          { year: year, month: { lt: month } },
        ],
      },
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });

    const preview = tenants.map((tenant) => {
      const prevInvoice = previousInvoices.find(
        (inv) => inv.tenantId === tenant.id
      );
      return {
        tenantId: tenant.id,
        tenantName: `${tenant.user.firstName} ${tenant.user.lastName}`,
        roomNumber: tenant.room?.roomNumber,
        waterCurrent: prevInvoice?.waterCurrent || 0,
        electricCurrent: prevInvoice?.electricCurrent || 0,
        estimatedTotal: Number(tenant.room?.basePrice) || 0,
        hasPreviousReading: !!prevInvoice,
      };
    });

    const totalInvoices = preview.length;
    const totalAmount = preview.reduce((sum, p) => sum + p.estimatedTotal, 0);
    const missingMeters = preview.filter((p) => !p.hasPreviousReading).length;

    return NextResponse.json({
      success: true,
      data: {
        preview,
        totalInvoices,
        totalAmount,
        missingMeters,
      },
    });
  } catch (error) {
    console.error("GET /api/invoices/generate error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate preview" },
      { status: 500 }
    );
  }
}

// POST /api/invoices/generate - Generate invoices for all active tenants
const generateSchema = z.object({
  month: z.number().int().min(1).max(12),
  year: z.number().int(),
  dueDate: z.string(),
  invoices: z.array(
    z.object({
      tenantId: z.string(),
      waterCurrent: z.number().min(0),
      electricCurrent: z.number().min(0),
    })
  ),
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

    // Only ADMIN and STAFF can generate invoices
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedFields = generateSchema.safeParse(body);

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

    const { month, year, dueDate, invoices: invoiceData } = validatedFields.data;

    // Get config
    const config = await prisma.dormitoryConfig.findFirst();
    if (!config) {
      return NextResponse.json(
        { success: false, error: "Dormitory config not found" },
        { status: 500 }
      );
    }

    const generatedInvoices = [];
    const waterRate = Number(config.waterRate);
    const electricRate = Number(config.electricRate);

    // Get current invoice count for numbering
    const existingCount = await prisma.invoice.count({
      where: { month, year },
    });

    for (let i = 0; i < invoiceData.length; i++) {
      const { tenantId, waterCurrent, electricCurrent } = invoiceData[i];

      // Get tenant with room
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        include: { room: true },
      });

      if (!tenant || !tenant.room) continue;

      // Get previous invoice for meter readings
      const previousInvoice = await prisma.invoice.findFirst({
        where: {
          tenantId,
          OR: [
            { year: { lt: year } },
            { year: year, month: { lt: month } },
          ],
        },
        orderBy: [{ year: "desc" }, { month: "desc" }],
      });

      const waterPrevious = previousInvoice?.waterCurrent || 0;
      const electricPrevious = previousInvoice?.electricCurrent || 0;

      // Calculate
      const waterUsage = waterCurrent - waterPrevious;
      const electricUsage = electricCurrent - electricPrevious;
      const waterAmount = waterUsage * waterRate;
      const electricAmount = electricUsage * electricRate;
      const roomPrice = Number(tenant.room.basePrice);
      const totalAmount = roomPrice + waterAmount + electricAmount;

      // Generate invoice number
      const invoiceNumber = `INV-${year}-${String(month).padStart(2, "0")}-${
        existingCount + i + 1
      }`;

      const invoice = await prisma.invoice.create({
        data: {
          invoiceNumber,
          tenantId,
          month,
          year,
          roomPrice,
          waterPrevious,
          waterCurrent,
          waterUsage,
          waterAmount,
          electricPrevious,
          electricCurrent,
          electricUsage,
          electricAmount,
          additionalFees: 0,
          discount: 0,
          totalAmount,
          dueDate: new Date(dueDate),
          status: "PENDING",
        },
      });

      generatedInvoices.push(invoice);
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          generated: generatedInvoices.length,
          invoices: generatedInvoices,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/invoices/generate error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate invoices" },
      { status: 500 }
    );
  }
}
