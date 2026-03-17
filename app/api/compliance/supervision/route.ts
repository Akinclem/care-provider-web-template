import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const staffId = url.searchParams.get("staffId");
    const status = url.searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (staffId) where.staffId = staffId;
    if (status) where.status = status;

    const records = await prisma.supervisionRecord.findMany({
      where,
      orderBy: { scheduledDate: "desc" },
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error("Supervision GET error:", error);
    return NextResponse.json({ error: "Failed to fetch supervision records" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      staffId,
      staffName,
      supervisorName,
      scheduledDate,
      completedDate,
      status,
      type,
      notes,
      actionPoints,
      staffSignedOff,
      nextDueDate,
    } = body;

    if (!staffId || !staffName || !supervisorName || !scheduledDate) {
      return NextResponse.json(
        { error: "staffId, staffName, supervisorName, and scheduledDate are required" },
        { status: 400 }
      );
    }

    const record = await prisma.supervisionRecord.create({
      data: {
        staffId,
        staffName,
        supervisorName,
        scheduledDate,
        completedDate: completedDate || null,
        status: status || "scheduled",
        type: type || "regular",
        notes: notes || null,
        actionPoints: actionPoints ? JSON.stringify(actionPoints) : null,
        staffSignedOff: staffSignedOff || false,
        nextDueDate: nextDueDate || null,
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("Supervision POST error:", error);
    return NextResponse.json({ error: "Failed to create supervision record" }, { status: 500 });
  }
}
