import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { readPrivateCv } from "@/lib/private-storage";

// GET — download a specific HR staff document
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string; docId: string }> }
) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;

    const { id: staffId, docId } = await params;

    const doc = await prisma.staffDocument.findUnique({
        where: { id: docId },
    });

    if (!doc || doc.staffId !== staffId) {
        return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    if (!doc.filePath) {
        return NextResponse.json({ error: "File path missing" }, { status: 404 });
    }

    const fileData = await readPrivateCv(doc.filePath);
    if (!fileData) {
        return NextResponse.json({ error: "File content unavailable" }, { status: 404 });
    }

    const headers = new Headers();
    headers.set("Content-Type", doc.mimeType || fileData.contentType || "application/octet-stream");
    headers.set("Content-Disposition", `attachment; filename="${doc.fileName || doc.name}"`);

    return new NextResponse(fileData.data, { headers });
}
