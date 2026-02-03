import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// POST /api/invoices/:id/payment - Tenant submit payment with slip
const paymentSchema = z.object({
  slipImageUrl: z.string().min(1, "กรุณาอัพโหลดสลิปการโอน"),
  paidAmount: z.number().positive("จำนวนเงินต้องมากกว่า 0"),
  paymentMethod: z.enum(["CASH", "BANK_TRANSFER"]).default("BANK_TRANSFER"),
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

    const { id } = await params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        tenant: {
          select: {
            userId: true,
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

    // TENANT can only pay their own invoices
    if (session.user.role === "TENANT") {
      if (invoice.tenant?.userId !== session.user.id) {
        return NextResponse.json(
          { success: false, error: "Forbidden" },
          { status: 403 }
        );
      }
    }

    // Can only pay PENDING invoices
    if (invoice.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: "Invoice is not pending payment" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedFields = paymentSchema.safeParse(body);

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

    const { slipImageUrl, paidAmount, paymentMethod, notes } = validatedFields.data;

    // Check if paid amount matches (allow small difference for rounding)
    const totalAmount = Number(invoice.totalAmount);
    if (Math.abs(paidAmount - totalAmount) > 1) {
      return NextResponse.json(
        {
          success: false,
          error: `จำนวนเงินไม่ตรงกับยอดบิล ต้องชำระ ${totalAmount} บาท`,
        },
        { status: 400 }
      );
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: {
        status: "PENDING_VERIFICATION",
        slipImageUrl,
        paidAmount,
        paymentMethod,
        notes,
        paidAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        invoice: updatedInvoice,
        message: "ส่งหลักฐานการชำระเงินสำเร็จ รอการตรวจสอบ",
      },
    });
  } catch (error) {
    console.error("POST /api/invoices/:id/payment error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit payment" },
      { status: 500 }
    );
  }
}
