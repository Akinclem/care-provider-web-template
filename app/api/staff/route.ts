import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";

// GET — list all staff (with optional search)
export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"]);
    if (auth.response) return auth.response;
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
                        { firstName: { contains: search, mode: "insensitive" } },
                        { lastName: { contains: search, mode: "insensitive" } },
                        { email: { contains: search, mode: "insensitive" } },
                        { staffNumber: { contains: search, mode: "insensitive" } },
                        { role: { contains: search, mode: "insensitive" } },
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
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;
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

        // Fetch the application and offers
        const app = await prisma.jobApplication.findUnique({ 
            where: { id: applicationId },
            include: { offers: true }
        });
        
        if (!app) {
            return NextResponse.json({ error: "Application not found" }, { status: 404 });
        }

        const hasOfferedStatus = app.status === "OFFERED" || app.offers.some((o) => o.status === "ACCEPTED" || o.status === "ISSUED");
        if (!hasOfferedStatus) {
            return NextResponse.json({ error: "Cannot convert to staff without an issued or accepted offer." }, { status: 400 });
        }

        // Fetch completed references to pre-check onboarding
        const completedRefs = await prisma.referenceRequest.count({
            where: { applicationId, status: "COMPLETED" },
        });

        // Convert inside a single transaction
        const staff = await prisma.$transaction(async (tx) => {
            const count = await tx.staff.count();
            const staffNumber = `ZAC-${String(count + 1).padStart(4, "0")}`;

            const newStaff = await tx.staff.create({
                data: {
                    applicationId,
                    staffNumber,
                    title: app.title || "Mr/Ms",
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
                    status: "ONBOARDING",
                    onboardingTasks: {
                        create: [
                            { title: "Contract Signed", status: "pending" },
                            { title: "Right to Work Verified", status: "pending" },
                            { title: "Bank Details", status: "pending" },
                            { title: "PVG Checked", status: app.pvgMember ? "completed" : "pending" },
                            { title: "References Completed", status: completedRefs >= 2 ? "completed" : "pending" }
                        ]
                    }
                },
            });

            return newStaff;
        });

        return NextResponse.json(staff, { status: 201 });
    } catch (err: any) {
        console.error("Staff creation error:", err);
        return NextResponse.json({ error: err.message || "Failed to create staff record" }, { status: 500 });
    }
}
