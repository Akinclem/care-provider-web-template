import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    try {
        const messages = await prisma.contactEnquiry.findMany({
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(messages);
    } catch (error) {
        console.error("Failed to fetch messages:", error);
        return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
    }
}
