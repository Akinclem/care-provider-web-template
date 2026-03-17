import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const careType = url.searchParams.get("careType");
    const search = url.searchParams.get("search");

    const where: Record<string, unknown> = {};

    if (status && status !== "all") {
        where.status = status;
    }
    if (careType && careType !== "all") {
        where.careType = careType;
    }
    if (search) {
        where.OR = [
            { firstName: { contains: search } },
            { lastName: { contains: search } },
            { postcode: { contains: search } },
            { address: { contains: search } },
        ];
    }

    const clients = await prisma.careClient.findMany({
        where,
        include: { _count: { select: { visits: true } } },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(clients);
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const client = await prisma.careClient.create({
            data: {
                firstName: body.firstName,
                lastName: body.lastName,
                dateOfBirth: body.dateOfBirth || null,
                phone: body.phone || null,
                email: body.email || null,
                address: body.address,
                city: body.city || "Glasgow",
                postcode: body.postcode,
                emergencyContact: body.emergencyContact || null,
                gpDetails: body.gpDetails || null,
                careType: body.careType,
                careLevel: body.careLevel || "standard",
                weeklyHours: body.weeklyHours ? parseFloat(body.weeklyHours) : 0,
                carePlan: body.carePlan || null,
                specialRequirements: body.specialRequirements || null,
                riskAssessment: body.riskAssessment || null,
                preferredCarers: body.preferredCarers || null,
                preferredTimes: body.preferredTimes || null,
                genderPreference: body.genderPreference || null,
                status: body.status || "active",
                startDate: body.startDate || null,
                endDate: body.endDate || null,
                localAuthority: body.localAuthority || null,
            },
        });

        return NextResponse.json(client, { status: 201 });
    } catch (err) {
        console.error("POST /api/clients error:", err);
        return NextResponse.json({ error: "Failed to create client" }, { status: 500 });
    }
}
