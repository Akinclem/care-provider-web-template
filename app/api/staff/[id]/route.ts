import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET — single staff record with documents
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const staff = await prisma.staff.findUnique({
        where: { id },
        include: { documents: { orderBy: { uploadedAt: "desc" } } },
    });
    if (!staff) {
        return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }
    return NextResponse.json(staff);
}

// PATCH — update staff record
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const body = await req.json();

        // Only allow updating specific fields
        const allowed = [
            "title", "firstName", "lastName", "email", "phone",
            "address", "city", "postcode", "emergencyContact", "niNumber",
            "role", "contractType", "weeklyHours", "startDate", "probationEndDate", "status",
            "rightToWorkVerified", "rightToWorkExpiry",
            "pvgMember", "pvgMembershipNumber", "pvgVerified", "pvgVerifiedDate",
            "ssscRegistered", "ssscNumber", "ssscVerified", "ssscExpiryDate",
            "nmcRegistered", "nmcPinNumber",
            "hasDrivingLicense", "hasOwnVehicle",
            "onboardingChecklist", "adminNotes",
        ];

        const data: Record<string, unknown> = {};
        for (const key of allowed) {
            if (key in body) data[key] = body[key];
        }

        const staff = await prisma.staff.update({
            where: { id },
            data,
            include: { documents: { orderBy: { uploadedAt: "desc" } } },
        });
        return NextResponse.json(staff);
    } catch (err) {
        console.error("Staff update error:", err);
        return NextResponse.json({ error: "Failed to update staff record" }, { status: 500 });
    }
}

// DELETE — remove staff record
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        await prisma.staff.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
    }
}
