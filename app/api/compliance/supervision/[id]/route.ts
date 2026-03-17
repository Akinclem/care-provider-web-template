import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const data: Record<string, unknown> = {};
    if (body.supervisorName !== undefined) data.supervisorName = body.supervisorName;
    if (body.scheduledDate !== undefined) data.scheduledDate = body.scheduledDate;
    if (body.completedDate !== undefined) data.completedDate = body.completedDate || null;
    if (body.status !== undefined) data.status = body.status;
    if (body.type !== undefined) data.type = body.type;
    if (body.notes !== undefined) data.notes = body.notes || null;
    if (body.actionPoints !== undefined)
      data.actionPoints = Array.isArray(body.actionPoints)
        ? JSON.stringify(body.actionPoints)
        : body.actionPoints;
    if (body.staffSignedOff !== undefined) data.staffSignedOff = body.staffSignedOff;
    if (body.nextDueDate !== undefined) data.nextDueDate = body.nextDueDate || null;

    const record = await prisma.supervisionRecord.update({
      where: { id },
      data,
    });

    return NextResponse.json(record);
  } catch (error) {
    console.error("Supervision PATCH error:", error);
    return NextResponse.json({ error: "Failed to update supervision record" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.supervisionRecord.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Supervision DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete supervision record" }, { status: 500 });
  }
}
