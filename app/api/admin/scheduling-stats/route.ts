import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    // Get current week boundaries (Monday-Sunday)
    const now = new Date();
    const day = now.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const fmt = (d: Date) => d.toISOString().split("T")[0];
    const weekStart = fmt(monday);
    const weekEnd = fmt(sunday);

    const [
        totalClients,
        activeClients,
        totalVisitsThisWeek,
        completedVisitsThisWeek,
        unassignedVisits,
    ] = await Promise.all([
        prisma.careClient.count(),
        prisma.careClient.count({ where: { status: "active" } }),
        prisma.careVisit.count({
            where: { date: { gte: weekStart, lte: weekEnd } },
        }),
        prisma.careVisit.count({
            where: {
                date: { gte: weekStart, lte: weekEnd },
                status: "completed",
            },
        }),
        prisma.careVisit.count({
            where: {
                date: { gte: weekStart, lte: weekEnd },
                staffId: null,
            },
        }),
    ]);

    return NextResponse.json({
        totalClients,
        activeClients,
        totalVisitsThisWeek,
        completedVisitsThisWeek,
        unassignedVisits,
    });
}
