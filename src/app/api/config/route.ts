import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/config - Get dormitory configuration
export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get or create default config
    let config = await prisma.dormitoryConfig.findFirst();

    if (!config) {
      // Create default config if not exists
      config = await prisma.dormitoryConfig.create({
        data: {
          name: "หอพักของฉัน",
          waterRate: 18.0,
          electricRate: 8.0,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: { config },
    });
  } catch (error) {
    console.error("GET /api/config error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch config" },
      { status: 500 }
    );
  }
}

// PUT /api/config - Update dormitory configuration (Admin only)
const updateConfigSchema = z.object({
  name: z.string().min(1, "กรุณาระบุชื่อหอพัก").optional(),
  address: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  logoUrl: z.string().optional().nullable(),
  waterRate: z.number().min(0, "ค่าน้ำต้องไม่ต่ำกว่า 0").optional(),
  electricRate: z.number().min(0, "ค่าไฟต้องไม่ต่ำกว่า 0").optional(),
  bankName: z.string().optional().nullable(),
  accountNumber: z.string().optional().nullable(),
  accountName: z.string().optional().nullable(),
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

    // Only ADMIN can update config
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden - Admin only" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedFields = updateConfigSchema.safeParse(body);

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

    // Get existing config or create new one
    let config = await prisma.dormitoryConfig.findFirst();

    if (config) {
      // Update existing config
      config = await prisma.dormitoryConfig.update({
        where: { id: config.id },
        data: {
          ...validatedFields.data,
          updatedBy: session.user.id,
        },
      });
    } else {
      // Create new config
      config = await prisma.dormitoryConfig.create({
        data: {
          name: validatedFields.data.name || "หอพักของฉัน",
          address: validatedFields.data.address,
          phone: validatedFields.data.phone,
          email: validatedFields.data.email,
          logoUrl: validatedFields.data.logoUrl,
          waterRate: validatedFields.data.waterRate || 18.0,
          electricRate: validatedFields.data.electricRate || 8.0,
          bankName: validatedFields.data.bankName,
          accountNumber: validatedFields.data.accountNumber,
          accountName: validatedFields.data.accountName,
          updatedBy: session.user.id,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: { config },
    });
  } catch (error) {
    console.error("PUT /api/config error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update config" },
      { status: 500 }
    );
  }
}
