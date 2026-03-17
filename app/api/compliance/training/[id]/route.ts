import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const record = await prisma.trainingRecord.update({
      where: { id },
      data: {
        ...(body.courseName !== undefined && { courseName: body.courseName }),
        ...(body.category !== undefined && { category: body.category }),
        ...(body.provider !== undefined && { provider: body.provider || null }),
        ...(body.certificateRef !== undefined && { certificateRef: body.certificateRef || null }),
        ...(body.completedDate !== undefined && { completedDate: body.completedDate || null }),
        ...(body.expiryDate !== undefined && { expiryDate: body.expiryDate || null }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.notes !== undefined && { notes: body.notes || null }),
        ...(body.documentId !== undefined && { documentId: body.documentId || null }),
      },
    });

    return NextResponse.json(record);
  } catch (error) {
    console.error("Training PATCH error:", error);
    return NextResponse.json({ error: "Failed to update training record" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.trainingRecord.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Training DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete training record" }, { status: 500 });
  }
}
