import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BLOG_ROLES, requirePortal } from "@/lib/security";

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await requirePortal(req, BLOG_ROLES, true);
    if (auth.response) return auth.response;
    try {
        const { id } = await params;
        const body = await req.json();
        const { approved, featured, adminReply } = body;

        const review = await prisma.review.update({
            where: { id },
            data: {
                ...(approved !== undefined && { approved }),
                ...(featured !== undefined && { featured }),
                ...(adminReply !== undefined && { adminReply }),
            },
        });

        const user = auth.user;
        {
            let actionText = "review.update";
            if (approved === true) actionText = "review.approve";
            else if (approved === false) actionText = "review.reject";
            
            const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
            await prisma.auditLog.create({
                data: {
                    userId: user.id,
                    userName: user.name,
                    userRole: user.role,
                    action: actionText,
                    entityType: "Review",
                    entityId: id,
                    ipAddress: ip,
                }
            });
        }

        return NextResponse.json(review);
    } catch {
        return NextResponse.json(
            { error: "Failed to update review." },
            { status: 500 }
        );
    }
}

export async function DELETE(
    _req: NextRequest,
    _context: { params: Promise<{ id: string }> }
) {
    return NextResponse.json({ error: "Review deletion is disabled." }, { status: 405, headers: { Allow: "PATCH" } });
}
