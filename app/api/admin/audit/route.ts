import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePortal } from "@/lib/security";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"]);
    if (auth.response) return auth.response;
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const action = searchParams.get("action");
        const entityType = searchParams.get("entityType");
        const userId = searchParams.get("userId");

        const skip = (page - 1) * limit;

        const where: any = {};
        if (action) where.action = action;
        if (entityType) where.entityType = entityType;
        if (userId) where.userId = userId;

        const [logs, total] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.auditLog.count({ where }),
        ]);

        return NextResponse.json({
            logs,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (e) {
        console.error("Audit Logs API Error:", e);
        return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
    }
}
