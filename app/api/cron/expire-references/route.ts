import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySystemJob } from "@/lib/security";

export async function GET(req: NextRequest) {
    if (!verifySystemJob(req, "expire-references")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const now = new Date();

        const result = await prisma.referenceRequest.updateMany({
            where: {
                status: { in: ["PENDING", "SENT", "OPENED"] },
                expiresAt: { lt: now },
            },
            data: { status: "EXPIRED", tokenRevokedAt: now, tokenRevokedReason: "EXPIRED" },
        });

        return NextResponse.json({ expired: result.count });
    } catch (err) {
        console.error("[Cron] Expire references failed:", err);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
