import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const client = await prisma.careClient.findUnique({
        where: { id },
        include: {
            visits: { orderBy: { date: "asc" } },
        },
    });

    if (!client) {
        return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    return NextResponse.json(client);
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const body = await req.json();
        if (body.weeklyHours !== undefined) {
            body.weeklyHours = parseFloat(body.weeklyHours);
        }
        const client = await prisma.careClient.update({
            where: { id },
            data: body,
        });
        return NextResponse.json(client);
    } catch (err) {
        console.error("PATCH /api/clients/[id] error:", err);
        return NextResponse.json({ error: "Failed to update client" }, { status: 500 });
    }
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        await prisma.careClient.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("DELETE /api/clients/[id] error:", err);
        return NextResponse.json({ error: "Failed to delete client" }, { status: 500 });
    }
}
