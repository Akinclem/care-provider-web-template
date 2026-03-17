import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await req.json();
        const { approved, featured, adminReply } = body;

        const review = await prisma.review.update({
            where: { id: params.id },
            data: {
                ...(approved !== undefined && { approved }),
                ...(featured !== undefined && { featured }),
                ...(adminReply !== undefined && { adminReply }),
            },
        });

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
    { params }: { params: { id: string } }
) {
    try {
        await prisma.review.delete({
            where: { id: params.id },
        });
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json(
            { error: "Failed to delete review." },
            { status: 500 }
        );
    }
}
