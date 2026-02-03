import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

// GET /api/tenants - List all tenants
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only ADMIN and STAFF can list tenants
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const roomId = searchParams.get("roomId");
    const search = searchParams.get("search");

    const where: any = {};

    if (status) {
      where.contract = { status };
    }
    if (roomId) {
      where.roomId = roomId;
    }
    if (search) {
      where.user = {
        OR: [
          { firstName: { contains: search, mode: "insensitive" } },
          { lastName: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { phone: { contains: search, mode: "insensitive" } },
        ],
      };
    }

    const tenants = await prisma.tenant.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        room: {
          select: {
            id: true,
            roomNumber: true,
            floor: true,
            basePrice: true,
          },
        },
        contract: {
          select: {
            id: true,
            startDate: true,
            endDate: true,
            status: true,
            depositAmount: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: { tenants },
    });
  } catch (error) {
    console.error("GET /api/tenants error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch tenants" },
      { status: 500 }
    );
  }
}

// POST /api/tenants - Register new tenant and assign room
const createTenantSchema = z.object({
  user: z.object({
    email: z.string().email(),
    password: z.string().min(6),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    phone: z.string().optional(),
  }),
  idCardNumber: z.string().optional(),
  idCardImage: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
  roomId: z.string(),
  contract: z.object({
    startDate: z.string(),
    endDate: z.string(),
    depositAmount: z.number().positive(),
  }),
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

    // Only ADMIN and STAFF can create tenants
    if (session.user.role === "TENANT") {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedFields = createTenantSchema.safeParse(body);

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

    const { user, idCardNumber, idCardImage, emergencyContact, emergencyPhone, roomId, contract } =
      validatedFields.data;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: user.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "Email already exists" },
        { status: 409 }
      );
    }

    // Check if room exists and is available
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { tenant: true },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404 }
      );
    }

    if (room.tenant) {
      return NextResponse.json(
        { success: false, error: "Room is already occupied" },
        { status: 409 }
      );
    }

    if (room.status !== "AVAILABLE") {
      return NextResponse.json(
        { success: false, error: "Room is not available" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(user.password, 10);

    // Create user, tenant, contract, and update room status in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const newUser = await tx.user.create({
        data: {
          email: user.email,
          password: hashedPassword,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          role: "TENANT",
        },
      });

      // Create tenant
      const tenant = await tx.tenant.create({
        data: {
          userId: newUser.id,
          roomId,
          idCardNumber,
          idCardImage,
          emergencyContact,
          emergencyPhone,
        },
      });

      // Create contract
      const newContract = await tx.contract.create({
        data: {
          tenantId: tenant.id,
          startDate: new Date(contract.startDate),
          endDate: new Date(contract.endDate),
          depositAmount: contract.depositAmount,
          status: "ACTIVE",
        },
      });

      // Update room status to OCCUPIED
      await tx.room.update({
        where: { id: roomId },
        data: { status: "OCCUPIED" },
      });

      return { user: newUser, tenant, contract: newContract };
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          tenant: result.tenant,
          user: result.user,
          contract: result.contract,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/tenants error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create tenant" },
      { status: 500 }
    );
  }
}
