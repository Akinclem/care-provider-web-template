import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePortal } from "@/lib/security";

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN", "SERVICE_MANAGER"]);
    if (auth.response) return auth.response;

    try {
        const { searchParams } = new URL(req.url);
        const status = searchParams.get("status") || "AVAILABLE"; // AVAILABLE, BOOKED, CANCELLED

        const slots = await prisma.interviewSlot.findMany({
            where: { status: status as any },
            orderBy: { startAt: "asc" }
        });

        return NextResponse.json(slots);
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN", "SERVICE_MANAGER"], true);
    if (auth.response) return auth.response;

    try {
        const body = await req.json();
        const { startAt, endAt, duration, location, link } = body;

        if (!startAt || !endAt || !duration) {
            return NextResponse.json({ error: "startAt, endAt, and duration are required" }, { status: 400 });
        }

        const slot = await prisma.interviewSlot.create({
            data: {
                organiserId: auth.user.id,
                startAt: new Date(startAt),
                endAt: new Date(endAt),
                duration: parseInt(duration, 10),
                location,
                link,
                status: "AVAILABLE",
            }
        });

        return NextResponse.json(slot, { status: 201 });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN", "SERVICE_MANAGER"], true);
    if (auth.response) return auth.response;

    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

        const slot = await prisma.interviewSlot.findUnique({ where: { id } });
        if (!slot) return NextResponse.json({ error: "Slot not found" }, { status: 404 });
        
        if (slot.status === "BOOKED") {
            return NextResponse.json({ error: "Cannot delete a booked slot" }, { status: 400 });
        }

        await prisma.interviewSlot.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
