import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { storePrivateCv } from "@/lib/private-storage";

// GET — list all documents for a staff member
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    const { id } = await params;

    const documents = await prisma.staffDocument.findMany({
        where: { staffId: id },
        orderBy: { id: "desc" },
    });

    return NextResponse.json(documents);
}

// POST — upload a new HR document for a staff member
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES, true);
    if (auth.response) return auth.response;
    const { id: staffId } = await params;

    try {
        const staff = await prisma.staff.findUnique({ where: { id: staffId } });
        if (!staff) {
            return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
        }

        const formData = await req.formData();
        const file = formData.get("file") as File | null;
        const name = (formData.get("name") as string) || file?.name || "HR Document";
        const category = (formData.get("category") as string) || "compliance";
        const type = (formData.get("type") as string) || "general";
        const expiryDate = (formData.get("expiryDate") as string) || null;
        const notes = (formData.get("notes") as string) || null;

        if (!file) {
            return NextResponse.json({ error: "File is required" }, { status: 400 });
        }

        const stored = await storePrivateCv(file);

        const newDoc = await prisma.staffDocument.create({
            data: {
                staffId,
                name,
                category,
                type,
                fileName: file.name,
                filePath: stored.locator,
                fileSize: file.size,
                mimeType: stored.contentType,
                expiryDate,
                notes,
                verified: true,
                verifiedBy: auth.user.name,
                verifiedAt: new Date(),
            },
        });

        await prisma.auditLog.create({
            data: {
                userId: auth.user.id,
                userName: auth.user.name,
                userRole: auth.user.role,
                action: "staff.document_upload",
                entityType: "StaffDocument",
                entityId: newDoc.id,
                details: JSON.stringify({ staffId, name, category, type }),
            },
        });

        return NextResponse.json(newDoc, { status: 201 });
    } catch (err: any) {
        console.error("Upload HR document error:", err);
        return NextResponse.json({ error: err.message || "Failed to upload document" }, { status: 500 });
    }
}
