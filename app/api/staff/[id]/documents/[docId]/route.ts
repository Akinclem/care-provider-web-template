import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { unlink } from "fs/promises";
import path from "path";

// PATCH — update document metadata (verify, add notes, etc.)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string; docId: string }> }) {
    const { docId } = await params;
    try {
        const body = await req.json();
        const allowed = ["name", "category", "type", "expiryDate", "verified", "verifiedBy", "notes"];
        const data: Record<string, unknown> = {};
        for (const key of allowed) {
            if (key in body) data[key] = body[key];
        }
        if (body.verified) {
            data.verifiedAt = new Date();
        }
        const doc = await prisma.staffDocument.update({ where: { id: docId }, data });
        return NextResponse.json(doc);
    } catch {
        return NextResponse.json({ error: "Failed to update document" }, { status: 500 });
    }
}

// DELETE — delete a document
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; docId: string }> }) {
    const { docId } = await params;
    try {
        const doc = await prisma.staffDocument.findUnique({ where: { id: docId } });
        if (!doc) {
            return NextResponse.json({ error: "Document not found" }, { status: 404 });
        }
        // Delete file from disk
        try {
            await unlink(path.join(process.cwd(), "public", doc.filePath));
        } catch { /* file may already be gone */ }
        await prisma.staffDocument.delete({ where: { id: docId } });
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: "Failed to delete document" }, { status: 500 });
    }
}
