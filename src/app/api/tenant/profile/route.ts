import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// PUT /api/tenant/profile - Update tenant profile
const updateProfileSchema = z.object({
  phone: z.string().optional().nullable(),
  emergencyContact: z.string().optional().nullable(),
  emergencyPhone: z.string().optional().nullable(),
});

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only TENANT can access
    if (session.user.role !== "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden - Tenant only" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedFields = updateProfileSchema.safeParse(body);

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

    // Get tenant
    const tenant = await prisma.tenant.findUnique({
      where: { userId: session.user.id },
    });

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: "Tenant not found" },
        { status: 404 }
      );
    }

    // Update user phone
    if (validatedFields.data.phone !== undefined) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { phone: validatedFields.data.phone },
      });
    }

    // Update tenant emergency info
    const updatedTenant = await prisma.tenant.update({
      where: { id: tenant.id },
      data: {
        emergencyContact: validatedFields.data.emergencyContact,
        emergencyPhone: validatedFields.data.emergencyPhone,
      },
    });

    return NextResponse.json({
      success: true,
      data: { tenant: updatedTenant },
    });
  } catch (error) {
    console.error("PUT /api/tenant/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
