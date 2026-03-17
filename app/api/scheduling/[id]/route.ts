import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendShiftNotificationEmail } from "@/lib/email";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const visit = await prisma.careVisit.findUnique({
        where: { id },
        include: { client: true },
    });

    if (!visit) {
        return NextResponse.json({ error: "Visit not found" }, { status: 404 });
    }

    return NextResponse.json(visit);
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const body = await req.json();

        // Get the original visit before updating
        const originalVisit = await prisma.careVisit.findUnique({
            where: { id },
            include: { client: true },
        });

        if (!originalVisit) {
            return NextResponse.json({ error: "Visit not found" }, { status: 404 });
        }

        // Recalculate duration if times changed
        if (body.startTime && body.endTime) {
            const [sh, sm] = body.startTime.split(":").map(Number);
            const [eh, em] = body.endTime.split(":").map(Number);
            let duration = (eh * 60 + em) - (sh * 60 + sm);
            if (duration < 0) duration += 24 * 60;
            body.duration = duration;
        }

        const visit = await prisma.careVisit.update({
            where: { id },
            data: body,
            include: { client: true },
        });

        // Send email notification if shift was assigned and details were updated
        if (visit.staffId) {
            // Check if assignment or important details changed
            const hasChanges =
                body.staffId ||
                body.date ||
                body.startTime ||
                body.endTime ||
                body.notes;

            if (hasChanges) {
                const staff = await prisma.staff.findUnique({
                    where: { id: visit.staffId },
                    select: { email: true, firstName: true, lastName: true },
                });

                if (staff && visit.client) {
                    try {
                        await sendShiftNotificationEmail({
                            staffEmail: staff.email,
                            staffName: `${staff.firstName} ${staff.lastName}`,
                            clientName: `${visit.client.firstName} ${visit.client.lastName}`,
                            clientAddress: visit.client.address,
                            clientPostcode: visit.client.postcode,
                            visitDate: visit.date,
                            startTime: visit.startTime,
                            endTime: visit.endTime,
                            visitType: visit.visitType,
                            notes: visit.notes || undefined,
                            eventType: "updated",
                        });
                    } catch (emailErr) {
                        console.error("Failed to send shift update notification:", emailErr);
                    }
                }
            }
        }

        return NextResponse.json(visit);
    } catch (err) {
        console.error("PATCH /api/scheduling/[id] error:", err);
        return NextResponse.json({ error: "Failed to update visit" }, { status: 500 });
    }
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        // Get visit before deleting to have details for email
        const visit = await prisma.careVisit.findUnique({
            where: { id },
            include: { client: true },
        });

        if (!visit) {
            return NextResponse.json({ error: "Visit not found" }, { status: 404 });
        }

        // Delete the visit
        await prisma.careVisit.delete({ where: { id } });

        // Send cancellation email if shift was assigned
        if (visit.staffId && visit.client) {
            const staff = await prisma.staff.findUnique({
                where: { id: visit.staffId },
                select: { email: true, firstName: true, lastName: true },
            });

            if (staff) {
                try {
                    await sendShiftNotificationEmail({
                        staffEmail: staff.email,
                        staffName: `${staff.firstName} ${staff.lastName}`,
                        clientName: `${visit.client.firstName} ${visit.client.lastName}`,
                        clientAddress: visit.client.address,
                        clientPostcode: visit.client.postcode,
                        visitDate: visit.date,
                        startTime: visit.startTime,
                        endTime: visit.endTime,
                        visitType: visit.visitType,
                        eventType: "cancelled",
                    });
                } catch (emailErr) {
                    console.error("Failed to send shift cancellation notification:", emailErr);
                }
            }
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("DELETE /api/scheduling/[id] error:", err);
        return NextResponse.json({ error: "Failed to delete visit" }, { status: 500 });
    }
}
