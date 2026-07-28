import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { deletePrivateCv } from "@/lib/private-storage";

// GET — single staff record with documents, onboarding, and recruitment application data
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    const { id } = await params;

    const staff = await prisma.staff.findUnique({
        where: { id },
        include: {
            documents: { orderBy: { id: "desc" } },
            onboardingTasks: { orderBy: { createdAt: "asc" } },
            application: {
                include: {
                    offers: { orderBy: { createdAt: "desc" } },
                    referenceRequests: { orderBy: { createdAt: "desc" } },
                },
            },
        },
    });

    if (!staff) {
        return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }
    return NextResponse.json(staff);
}

// PATCH — update staff record details & compliance checks
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES, true);
    if (auth.response) return auth.response;
    const { id } = await params;

    try {
        const body = await req.json();

        // Only allow updating specific fields
        const allowed = [
            "title", "firstName", "lastName", "email", "phone",
            "address", "city", "postcode", "emergencyContact", "niNumber",
            "role", "contractType", "weeklyHours", "startDate", "probationEndDate", "status",
            "rightToWork", "rightToWorkType", "rightToWorkVerified", "rightToWorkExpiry",
            "pvgMember", "pvgMembershipNumber", "pvgVerified", "pvgVerifiedDate",
            "ssscRegistered", "ssscNumber", "ssscVerified", "ssscExpiryDate",
            "nmcRegistered", "nmcPinNumber",
            "hasDrivingLicense", "hasOwnVehicle",
            "weekdayRate", "eveningRate", "weekendRate", "bankHolidayRate", "sleepInRate", "mileageRate",
            "adminNotes",
        ];

        const data: Record<string, unknown> = {};
        for (const key of allowed) {
            if (key in body) data[key] = body[key];
        }

        const staff = await prisma.staff.update({
            where: { id },
            data,
            include: {
                documents: { orderBy: { id: "desc" } },
                onboardingTasks: { orderBy: { createdAt: "asc" } },
                application: {
                    include: {
                        offers: { orderBy: { createdAt: "desc" } },
                        referenceRequests: { orderBy: { createdAt: "desc" } },
                    },
                },
            },
        });
        return NextResponse.json(staff);
    } catch (err: any) {
        console.error("Staff update error:", err);
        return NextResponse.json({ error: err.message || "Failed to update staff record" }, { status: 500 });
    }
}

// DELETE — remove staff record (Super Admin only)
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;

    try {
        const { id } = await params;
        const staff = await prisma.staff.findUnique({
            where: { id },
            include: { documents: true }
        });

        if (!staff) {
            return NextResponse.json({ error: "Staff not found" }, { status: 404 });
        }

        // Delete staff documents from storage
        for (const doc of staff.documents) {
            if (doc.filePath) {
                await deletePrivateCv(doc.filePath).catch(console.error);
            }
        }

        // Fetch originating application
        const app = await prisma.jobApplication.findUnique({
            where: { id: staff.applicationId || "" }
        });

        if (app) {
            if (app.cvFilePath) {
                await deletePrivateCv(app.cvFilePath).catch(console.error);
            }

            await prisma.humanRecruitmentDecision.deleteMany({ where: { applicationId: app.id } });
            await prisma.applicationTransition.deleteMany({ where: { applicationId: app.id } });
            await prisma.recruitmentAuditEvent.deleteMany({ where: { applicationId: app.id } });
            await prisma.referenceRequest.deleteMany({ where: { applicationId: app.id } });
            await prisma.interviewBooking.deleteMany({ where: { applicationId: app.id } });
            await prisma.offer.deleteMany({ where: { applicationId: app.id } });
        }

        await prisma.staff.delete({ where: { id } });

        if (app) {
            await prisma.jobApplication.delete({ where: { id: app.id } });
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Staff hard delete error:", error);
        return NextResponse.json({ error: "Failed to delete staff record: " + error.message }, { status: 500 });
    }
}
