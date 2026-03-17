import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const CRON_SECRET = process.env.CRON_SECRET;

function isAuthorized(req: NextRequest): boolean {
    // Allow localhost calls without auth
    const host = req.headers.get("host") || "";
    if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
        return true;
    }

    // Check Bearer token
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    return !!CRON_SECRET && token === CRON_SECRET;
}

export async function GET(req: NextRequest) {
    if (!isAuthorized(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const now = new Date();

        const result = await prisma.referenceRequest.updateMany({
            where: {
                status: { in: ["pending", "sent"] },
                expiresAt: { lt: now },
            },
            data: { status: "expired" },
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
