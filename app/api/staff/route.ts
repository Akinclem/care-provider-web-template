import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET — list all staff (with optional search)
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const staff = await prisma.staff.findMany({
        where: {
            ...where,
            ...(search
                ? {
                    OR: [
                        { firstName: { contains: search } },
                        { lastName: { contains: search } },
                        { email: { contains: search } },
                        { staffNumber: { contains: search } },
                    ],
                }
                : {}),
        },
        include: { documents: { select: { id: true, category: true, type: true, name: true, uploadedAt: true } } },
        orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(staff);
}

// POST — create a new staff record from an application
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { applicationId } = body;

        if (!applicationId) {
            return NextResponse.json({ error: "applicationId is required" }, { status: 400 });
        }

        // Check if staff record already exists for this application
        const existing = await prisma.staff.findUnique({ where: { applicationId } });
        if (existing) {
            return NextResponse.json({ error: "Staff record already exists for this application", staffId: existing.id }, { status: 409 });
        }

        // Fetch the application
        const app = await prisma.jobApplication.findUnique({ where: { id: applicationId } });
        if (!app) {
            return NextResponse.json({ error: "Application not found" }, { status: 404 });
        }

        // Generate staff number: ZAC-XXXX
        const count = await prisma.staff.count();
        const staffNumber = `ZAC-${String(count + 1).padStart(4, "0")}`;

        // Fetch completed references to pre-check onboarding
        const completedRefs = await prisma.referenceRequest.count({
            where: { applicationId, status: "completed" },
        });

        // Build initial onboarding checklist
        const checklist: Record<string, boolean> = {
            references_complete: completedRefs >= 2,
            right_to_work_verified: false,
            pvg_completed: !!app.pvgMember,
            sssc_verified: !!app.ssscRegistered,
        };

        const staff = await prisma.staff.create({
            data: {
                applicationId,
                staffNumber,
                title: app.title,
                firstName: app.firstName,
                lastName: app.lastName,
                dateOfBirth: app.dateOfBirth,
                nationality: app.nationality,
                email: app.email,
                phone: app.phone,
                address: app.address,
                city: app.city,
                postcode: app.postcode,
                role: app.role,
                weeklyHours: app.weeklyHours,
                startDate: app.earliestStartDate,
                rightToWork: app.rightToWork,
                rightToWorkType: app.rightToWorkType,
                pvgMember: app.pvgMember,
                pvgMembershipNumber: app.pvgMembershipNumber,
                ssscRegistered: app.ssscRegistered,
                ssscNumber: app.ssscNumber,
                nmcRegistered: app.nmcRegistered,
                nmcPinNumber: app.nmcPinNumber,
                hasDrivingLicense: app.hasDrivingLicense,
                hasOwnVehicle: app.hasOwnVehicle,
                atsScore: app.atsScore,
                atsResult: app.atsResult,
                onboardingChecklist: JSON.stringify(checklist),
                status: "onboarding",
            },
        });

        // Update application status to "offered"
        await prisma.jobApplication.update({
            where: { id: applicationId },
            data: { status: "offered" },
        });

        return NextResponse.json(staff, { status: 201 });
    } catch (err) {
        console.error("Staff creation error:", err);
        return NextResponse.json({ error: "Failed to create staff record" }, { status: 500 });
    }
}
