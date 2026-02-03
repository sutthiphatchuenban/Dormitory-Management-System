import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/tenants/:id/contract - Get tenant contract details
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

    const tenant = await prisma.tenant.findUnique({
      where: { id },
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
        contract: true,
      },
    });

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: "Tenant not found" },
        { status: 404 }
      );
    }

    // TENANT can only view their own contract
    if (session.user.role === "TENANT") {
      const currentTenant = await prisma.tenant.findFirst({
        where: { userId: session.user.id },
      });
      if (!currentTenant || currentTenant.id !== id) {
        return NextResponse.json(
          { success: false, error: "Forbidden" },
          { status: 403 }
        );
      }
    }

    if (!tenant.contract) {
      return NextResponse.json(
        { success: false, error: "Contract not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        contract: {
          ...tenant.contract,
          tenant: {
            id: tenant.id,
            user: tenant.user,
            room: tenant.room,
          },
        },
      },
    });
  } catch (error) {
    console.error("GET /api/tenants/:id/contract error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch contract" },
      { status: 500 }
    );
  }
}

// PUT /api/tenants/:id/contract - Update tenant contract
const updateContractSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  depositAmount: z.number().positive().optional(),
  documentUrl: z.string().optional(),
  status: z.enum(["ACTIVE", "EXPIRED", "TERMINATED"]).optional(),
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

    // Only ADMIN and STAFF can update contracts
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: { contract: true },
    });

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: "Tenant not found" },
        { status: 404 }
      );
    }

    if (!tenant.contract) {
      return NextResponse.json(
        { success: false, error: "Contract not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validatedFields = updateContractSchema.safeParse(body);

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
    if (updateData.startDate) {
      updateData.startDate = new Date(updateData.startDate);
    }
    if (updateData.endDate) {
      updateData.endDate = new Date(updateData.endDate);
    }

    const updatedContract = await prisma.contract.update({
      where: { id: tenant.contract.id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: { contract: updatedContract },
    });
  } catch (error) {
    console.error("PUT /api/tenants/:id/contract error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update contract" },
      { status: 500 }
    );
  }
}
