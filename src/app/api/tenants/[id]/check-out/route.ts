import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// POST /api/tenants/:id/check-out - Process tenant check-out
const checkOutSchema = z.object({
  checkOutDate: z.string(),
  returnDeposit: z.number().min(0),
  deductionReason: z.string().optional(),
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

    // Only ADMIN and STAFF can process check-out
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: {
        room: true,
        contract: true,
      },
    });

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: "Tenant not found" },
        { status: 404 }
      );
    }

    if (!tenant.contract || tenant.contract.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, error: "No active contract found" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedFields = checkOutSchema.safeParse(body);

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

    const { checkOutDate, returnDeposit, deductionReason, notes } = validatedFields.data;

    // Check for pending invoices
    const pendingInvoices = await prisma.invoice.count({
      where: {
        tenantId: id,
        status: { in: ["PENDING", "PENDING_VERIFICATION", "OVERDUE"] },
      },
    });

    if (pendingInvoices > 0) {
      return NextResponse.json(
        { success: false, error: "Tenant has pending invoices" },
        { status: 409 }
      );
    }

    // Process check-out in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update contract status to TERMINATED
      const updatedContract = await tx.contract.update({
        where: { id: tenant.contract!.id },
        data: {
          status: "TERMINATED",
          endDate: new Date(checkOutDate),
        },
      });

      // Update room status to AVAILABLE
      const updatedRoom = await tx.room.update({
        where: { id: tenant.roomId! },
        data: { status: "AVAILABLE" },
      });

      // Remove tenant-room relationship
      const updatedTenant = await tx.tenant.update({
        where: { id },
        data: { roomId: null },
      });

      // TODO: Create check-out record if needed

      return {
        tenant: updatedTenant,
        room: updatedRoom,
        contract: updatedContract,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        tenant: result.tenant,
        room: result.room,
        contract: result.contract,
        checkOutInfo: {
          checkOutDate,
          returnDeposit,
          deductionReason,
          notes,
        },
      },
    });
  } catch (error) {
    console.error("POST /api/tenants/:id/check-out error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process check-out" },
      { status: 500 }
    );
  }
}
