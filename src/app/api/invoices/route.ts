import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/invoices - List all invoices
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
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const status = searchParams.get("status");
    const tenantId = searchParams.get("tenantId");

    const where: any = {};

    if (month) where.month = parseInt(month);
    if (year) where.year = parseInt(year);
    if (status) where.status = status;
    if (tenantId) where.tenantId = tenantId;

    // TENANT can only see their own invoices
    if (session.user.role === "TENANT") {
      const tenant = await prisma.tenant.findFirst({
        where: { userId: session.user.id },
      });
      if (tenant) {
        where.tenantId = tenant.id;
      }
    }

    const invoices = await prisma.invoice.findMany({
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
            room: {
              select: {
                roomNumber: true,
              },
            },
          },
        },
      },
      orderBy: [{ year: "desc" }, { month: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      success: true,
      data: { invoices },
    });
  } catch (error) {
    console.error("GET /api/invoices error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

// POST /api/invoices - Create new invoice
const createInvoiceSchema = z.object({
  tenantId: z.string(),
  month: z.number().int().min(1).max(12),
  year: z.number().int(),
  waterCurrent: z.number().min(0),
  electricCurrent: z.number().min(0),
  additionalFees: z.number().min(0).default(0),
  discount: z.number().min(0).default(0),
  dueDate: z.string(),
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

    // Only ADMIN and STAFF can create invoices
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedFields = createInvoiceSchema.safeParse(body);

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

    const {
      tenantId,
      month,
      year,
      waterCurrent,
      electricCurrent,
      additionalFees,
      discount,
      dueDate,
    } = validatedFields.data;

    // Get tenant with room and config
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        room: true,
      },
    });

    if (!tenant || !tenant.room) {
      return NextResponse.json(
        { success: false, error: "Tenant or room not found" },
        { status: 404 }
      );
    }

    // Get dormitory config for rates
    const config = await prisma.dormitoryConfig.findFirst();
    if (!config) {
      return NextResponse.json(
        { success: false, error: "Dormitory config not found" },
        { status: 500 }
      );
    }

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

    // Calculate usage
    const waterUsage = waterCurrent - waterPrevious;
    const electricUsage = electricCurrent - electricPrevious;

    // Calculate amounts
    const waterRate = Number(config.waterRate);
    const electricRate = Number(config.electricRate);
    const waterAmount = waterUsage * waterRate;
    const electricAmount = electricUsage * electricRate;
    const roomPrice = Number(tenant.room.basePrice);

    const totalAmount =
      roomPrice + waterAmount + electricAmount + additionalFees - discount;

    // Generate invoice number
    const invoiceNumber = `INV-${year}-${String(month).padStart(2, "0")}-${
      (await prisma.invoice.count({ where: { month, year } })) + 1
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
        additionalFees,
        discount,
        totalAmount,
        dueDate: new Date(dueDate),
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: { invoice },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/invoices error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create invoice" },
      { status: 500 }
    );
  }
}
