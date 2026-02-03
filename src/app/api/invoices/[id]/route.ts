import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/invoices/:id - Get invoice details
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

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        tenant: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
              },
            },
            room: {
              select: {
                roomNumber: true,
                floor: true,
              },
            },
          },
        },
      },
    });

    if (!invoice) {
      return NextResponse.json(
        { success: false, error: "Invoice not found" },
        { status: 404 }
      );
    }

    // TENANT can only view their own invoices
    if (session.user.role === "TENANT") {
      const tenant = await prisma.tenant.findFirst({
        where: { userId: session.user.id },
      });
      if (!tenant || tenant.id !== invoice.tenantId) {
        return NextResponse.json(
          { success: false, error: "Forbidden" },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: { invoice },
    });
  } catch (error) {
    console.error("GET /api/invoices/:id error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch invoice" },
      { status: 500 }
    );
  }
}

// PUT /api/invoices/:id - Update invoice (before payment)
const updateInvoiceSchema = z.object({
  waterCurrent: z.number().min(0).optional(),
  electricCurrent: z.number().min(0).optional(),
  additionalFees: z.number().min(0).optional(),
  discount: z.number().min(0).optional(),
  dueDate: z.string().optional(),
});

export async function PUT(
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

    // Only ADMIN and STAFF can update invoices
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        tenant: {
          include: { room: true },
        },
      },
    });

    if (!invoice) {
      return NextResponse.json(
        { success: false, error: "Invoice not found" },
        { status: 404 }
      );
    }

    // Can only update PENDING invoices
    if (invoice.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: "Cannot update invoice that is not pending" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedFields = updateInvoiceSchema.safeParse(body);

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

    const updateData: any = { ...validatedFields.data };

    // Recalculate if meter readings changed
    if (
      validatedFields.data.waterCurrent !== undefined ||
      validatedFields.data.electricCurrent !== undefined
    ) {
      const config = await prisma.dormitoryConfig.findFirst();
      if (!config) {
        return NextResponse.json(
          { success: false, error: "Dormitory config not found" },
          { status: 500 }
        );
      }

      const waterCurrent =
        validatedFields.data.waterCurrent ?? invoice.waterCurrent;
      const electricCurrent =
        validatedFields.data.electricCurrent ?? invoice.electricCurrent;

      const waterUsage = waterCurrent - invoice.waterPrevious;
      const electricUsage = electricCurrent - invoice.electricPrevious;

      const waterRate = Number(config.waterRate);
      const electricRate = Number(config.electricRate);
      const waterAmount = waterUsage * waterRate;
      const electricAmount = electricUsage * electricRate;

      updateData.waterUsage = waterUsage;
      updateData.electricUsage = electricUsage;
      updateData.waterAmount = waterAmount;
      updateData.electricAmount = electricAmount;

      const additionalFees =
        validatedFields.data.additionalFees ?? invoice.additionalFees;
      const discount = validatedFields.data.discount ?? invoice.discount;

      updateData.totalAmount =
        Number(invoice.roomPrice) +
        waterAmount +
        electricAmount +
        Number(additionalFees) -
        Number(discount);
    }

    if (validatedFields.data.dueDate) {
      updateData.dueDate = new Date(validatedFields.data.dueDate);
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: { invoice: updatedInvoice },
    });
  } catch (error) {
    console.error("PUT /api/invoices/:id error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update invoice" },
      { status: 500 }
    );
  }
}
