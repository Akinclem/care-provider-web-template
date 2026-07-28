import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { deletePrivateCv } from "@/lib/private-storage";

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string; docId: string }> }
) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES, true);
    if (auth.response) return auth.response;

    const { id: staffId, docId } = await params;

    try {
        const doc = await prisma.staffDocument.findUnique({
            where: { id: docId },
        });

        if (!doc || doc.staffId !== staffId) {
            return NextResponse.json({ error: "Document not found" }, { status: 404 });
        }

        // Delete physical or blob file
        if (doc.filePath) {
            await deletePrivateCv(doc.filePath).catch((err) => {
                console.warn("[documents API] Storage delete warning:", err);
            });
        }

        // Delete DB record
        await prisma.staffDocument.delete({
            where: { id: docId },
        });

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: auth.user.id,
                userName: auth.user.name,
                userRole: auth.user.role,
                action: "staff.document_delete",
                entityType: "StaffDocument",
                entityId: docId,
                details: JSON.stringify({ staffId, name: doc.name, fileName: doc.fileName }),
            },
        });

        return NextResponse.json({ success: true, message: "Document deleted successfully" });
    } catch (err: any) {
        console.error("Delete HR document error:", err);
        return NextResponse.json({ error: err.message || "Failed to delete document" }, { status: 500 });
    }
}
