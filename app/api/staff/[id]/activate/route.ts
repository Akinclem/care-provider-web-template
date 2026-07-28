import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePortal } from "@/lib/security";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;
    
    try {
        const { id } = await params;
        const staff = await prisma.staff.findUnique({
            where: { id },
            include: { onboardingTasks: true }
        });

        if (!staff) {
            return NextResponse.json({ error: "Staff record not found" }, { status: 404 });
        }

        if (staff.status === "ACTIVE") {
            return NextResponse.json({ error: "Staff is already active" }, { status: 400 });
        }

        // Verification: gate active status on mandatory checks
        // For example, all onboardingTasks must be "completed"
        const pendingTasks = staff.onboardingTasks.filter(task => task.status !== "completed");
        if (pendingTasks.length > 0) {
            return NextResponse.json({ 
                error: `Cannot activate staff. There are ${pendingTasks.length} pending onboarding task(s).`,
                pendingTasks: pendingTasks.map(t => t.title)
            }, { status: 400 });
        }

        // Mandatory checks based on role/qualifications
        if (!staff.rightToWorkVerified) {
            return NextResponse.json({ error: "Right to Work must be verified before activation." }, { status: 400 });
        }

        if (staff.pvgMember && !staff.pvgVerified) {
            return NextResponse.json({ error: "PVG membership must be verified before activation." }, { status: 400 });
        }

        if (staff.ssscRegistered && !staff.ssscVerified) {
            return NextResponse.json({ error: "SSSC registration must be verified before activation." }, { status: 400 });
        }

        // Convert to active
        const updated = await prisma.staff.update({
            where: { id },
            data: { status: "ACTIVE" }
        });

        return NextResponse.json(updated);
    } catch (error) {
        console.error("Staff activation error:", error);
        return NextResponse.json({ error: "Failed to activate staff" }, { status: 500 });
    }
}
