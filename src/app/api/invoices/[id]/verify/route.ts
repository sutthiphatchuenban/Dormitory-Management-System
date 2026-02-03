import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// POST /api/invoices/:id/verify - Admin verify payment
const verifySchema = z.object({
  status: z.enum(["PAID", "REJECTED"]),
  notes: z.string().optional(),
});

export async function POST(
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

    // Only ADMIN can verify payments (STAFF cannot)
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden - Admin only" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });

    if (!invoice) {
      return NextResponse.json(
        { success: false, error: "Invoice not found" },
        { status: 404 }
      );
    }

    // Can only verify PENDING_VERIFICATION invoices
    if (invoice.status !== "PENDING_VERIFICATION") {
      return NextResponse.json(
        { success: false, error: "Invoice is not pending verification" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedFields = verifySchema.safeParse(body);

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

    const { status, notes } = validatedFields.data;

    const updateData: any = {
      status,
      notes,
      verifiedBy: session.user.id,
      verifiedAt: new Date(),
    };

    if (status === "PAID") {
      updateData.paidAt = new Date();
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
    console.error("POST /api/invoices/:id/verify error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to verify invoice" },
      { status: 500 }
    );
  }
}
