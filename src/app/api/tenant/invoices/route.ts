import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/tenant/invoices - Get tenant's invoices
export async function GET(request: Request) {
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

    // Parse query params
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const year = searchParams.get("year");

    const where: any = { tenantId: tenant.id };
    if (status) where.status = status;
    if (year) where.year = parseInt(year);

    // Get invoices
    const invoices = await prisma.invoice.findMany({
      where,
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });

    return NextResponse.json({
      success: true,
      data: { invoices },
    });
  } catch (error) {
    console.error("GET /api/tenant/invoices error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}
