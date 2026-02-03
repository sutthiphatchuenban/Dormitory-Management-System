import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/announcements - List all announcements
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
    const category = searchParams.get("category");
    const pinned = searchParams.get("pinned");

    const where: any = {};

    if (category) where.category = category;
    if (pinned === "true") where.isPinned = true;

    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: [
        { isPinned: "desc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({
      success: true,
      data: { announcements },
    });
  } catch (error) {
    console.error("GET /api/announcements error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch announcements" },
      { status: 500 }
    );
  }
}

// POST /api/announcements - Create new announcement (Admin only)
const createAnnouncementSchema = z.object({
  title: z.string().min(1, "กรุณาระบุหัวข้อ"),
  content: z.string().min(1, "กรุณาระบุเนื้อหา"),
  category: z.enum(["GENERAL", "MAINTENANCE", "PAYMENT", "EVENT", "EMERGENCY"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  isPinned: z.boolean().default(false),
  expiresAt: z.string().optional(),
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

    // Only ADMIN can create announcements
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden - Admin only" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedFields = createAnnouncementSchema.safeParse(body);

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

    const { title, content, category, priority, isPinned, expiresAt } = validatedFields.data;

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        category,
        priority,
        isPinned,
        createdBy: session.user.id,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: { announcement },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/announcements error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create announcement" },
      { status: 500 }
    );
  }
}
