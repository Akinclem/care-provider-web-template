import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

// GET — list documents for a staff member
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const docs = await prisma.staffDocument.findMany({
        where: { staffId: id },
        orderBy: { uploadedAt: "desc" },
    });
    return NextResponse.json(docs);
}

// POST — upload a document for a staff member
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        // Verify staff exists
        const staff = await prisma.staff.findUnique({ where: { id } });
        if (!staff) {
            return NextResponse.json({ error: "Staff not found" }, { status: 404 });
        }

        const formData = await req.formData();
        const file = formData.get("file") as File | null;
        const category = (formData.get("category") as string) || "other";
        const type = (formData.get("type") as string) || "other";
        const name = (formData.get("name") as string) || file?.name || "Document";
        const expiryDate = (formData.get("expiryDate") as string) || null;
        const notes = (formData.get("notes") as string) || null;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
        }

        // Create directory: public/uploads/staff/{staffNumber}/
        const uploadDir = path.join(process.cwd(), "public", "uploads", "staff", staff.staffNumber);
        await mkdir(uploadDir, { recursive: true });

        // Sanitise filename
        const ext = path.extname(file.name);
        const safeName = `${type}_${Date.now()}${ext}`.replace(/[^a-zA-Z0-9._-]/g, "_");
        const filePath = path.join(uploadDir, safeName);

        // Write file
        const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(filePath, buffer);

        const relativePath = `/uploads/staff/${staff.staffNumber}/${safeName}`;

        const doc = await prisma.staffDocument.create({
            data: {
                staffId: id,
                category,
                type,
                name,
                fileName: file.name,
                filePath: relativePath,
                fileSize: file.size,
                mimeType: file.type || null,
                expiryDate,
                notes,
            },
        });

        return NextResponse.json(doc, { status: 201 });
    } catch (err) {
        console.error("Document upload error:", err);
        return NextResponse.json({ error: "Failed to upload document" }, { status: 500 });
    }
}
