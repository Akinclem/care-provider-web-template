import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const staffId = url.searchParams.get("staffId");
    const category = url.searchParams.get("category");
    const status = url.searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (staffId) where.staffId = staffId;
    if (category) where.category = category;
    if (status) where.status = status;

    const records = await prisma.trainingRecord.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error("Training GET error:", error);
    return NextResponse.json({ error: "Failed to fetch training records" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      staffId,
      staffName,
      courseName,
      category,
      provider,
      certificateRef,
      completedDate,
      expiryDate,
      status,
      notes,
      documentId,
    } = body;

    if (!staffId || !staffName || !courseName || !category) {
      return NextResponse.json(
        { error: "staffId, staffName, courseName, and category are required" },
        { status: 400 }
      );
    }

    const record = await prisma.trainingRecord.create({
      data: {
        staffId,
        staffName,
        courseName,
        category,
        provider: provider || null,
        certificateRef: certificateRef || null,
        completedDate: completedDate || null,
        expiryDate: expiryDate || null,
        status: status || "pending",
        notes: notes || null,
        documentId: documentId || null,
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("Training POST error:", error);
    return NextResponse.json({ error: "Failed to create training record" }, { status: 500 });
  }
}
