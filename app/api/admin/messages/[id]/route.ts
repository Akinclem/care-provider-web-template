import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await requirePortal(request, RECRUITMENT_ROLES, true);
    if (auth.response) return auth.response;
    try {
        const { id } = await params;
        const { status } = await request.json();
        const msg = await prisma.contactEnquiry.update({
            where: { id },
            data: { status },
        });
        return NextResponse.json(msg);
    } catch (error) {
        console.error("Failed to update message:", error);
        return NextResponse.json({ error: "Failed to update message" }, { status: 500 });
    }
}

export async function DELETE(
    _request: NextRequest,
    _context: { params: Promise<{ id: string }> }
) {
    return NextResponse.json({ error: "Message deletion is disabled." }, { status: 405, headers: { Allow: "PATCH" } });
}
