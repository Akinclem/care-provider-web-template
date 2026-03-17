import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendShiftNotificationEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
    const url = new URL(req.url);
    const date = url.searchParams.get("date");
    const weekOf = url.searchParams.get("weekOf");
    const dateGreaterOrEqual = url.searchParams.get("dateGreaterOrEqual");
    const dateLessOrEqual = url.searchParams.get("dateLessOrEqual");
    const staffId = url.searchParams.get("staffId");
    const clientId = url.searchParams.get("clientId");
    const status = url.searchParams.get("status");

    const where: Record<string, unknown> = {};

    // Handle different date query types
    if (date) {
        where.date = date;
    } else if (weekOf) {
        // Calculate Monday-Sunday of the given week
        const d = new Date(weekOf + "T00:00:00");
        const day = d.getDay();
        const diff = day === 0 ? -6 : 1 - day; // Monday
        const monday = new Date(d);
        monday.setDate(d.getDate() + diff);
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        const fmt = (dt: Date) => dt.toISOString().split("T")[0];
        where.date = { gte: fmt(monday), lte: fmt(sunday) };
    } else if (dateGreaterOrEqual && dateLessOrEqual) {
        // For monthly view
        where.date = { gte: dateGreaterOrEqual, lte: dateLessOrEqual };
    }

    if (staffId && staffId !== "all") where.staffId = staffId;
    if (clientId && clientId !== "all") where.clientId = clientId;
    if (status && status !== "all") where.status = status;

    const visits = await prisma.careVisit.findMany({
        where,
        include: { client: { select: { firstName: true, lastName: true, careType: true, address: true, postcode: true } } },
        orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json(visits);
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // Calculate duration in minutes
        const [sh, sm] = body.startTime.split(":").map(Number);
        const [eh, em] = body.endTime.split(":").map(Number);
        let duration = (eh * 60 + em) - (sh * 60 + sm);
        if (duration < 0) duration += 24 * 60; // overnight

        const recurrence = body.recurrence || "none";
        const visits = [];

        // Determine how many visits to create
        let dates: string[] = [body.date];
        if (recurrence !== "none") {
            const baseDate = new Date(body.date + "T00:00:00");
            const intervalDays = recurrence === "daily" ? 1 : recurrence === "weekly" ? 7 : 14;
            const totalWeeks = 4;
            const totalVisits = recurrence === "daily" ? totalWeeks * 7 : totalWeeks;

            dates = [];
            for (let i = 0; i < totalVisits; i++) {
                const d = new Date(baseDate);
                d.setDate(baseDate.getDate() + i * intervalDays);
                dates.push(d.toISOString().split("T")[0]);
            }
        }

        // Get client details for email
        const client = await prisma.careClient.findUnique({
            where: { id: body.clientId },
            select: { firstName: true, lastName: true, address: true, postcode: true },
        });

        // Get staff details for email (if assigned)
        let staff = null;
        if (body.staffId) {
            staff = await prisma.staff.findUnique({
                where: { id: body.staffId },
                select: { email: true, firstName: true, lastName: true },
            });
        }

        for (const visitDate of dates) {
            const visit = await prisma.careVisit.create({
                data: {
                    clientId: body.clientId,
                    staffId: body.staffId || null,
                    staffName: body.staffName || null,
                    date: visitDate,
                    startTime: body.startTime,
                    endTime: body.endTime,
                    duration,
                    recurrence: recurrence === "none" ? null : recurrence,
                    visitType: body.visitType || "personal_care",
                    tasks: body.tasks || null,
                    notes: body.notes || null,
                    status: "scheduled",
                },
            });
            visits.push(visit);

            // Send email notification if staff is assigned
            if (staff && client) {
                try {
                    await sendShiftNotificationEmail({
                        staffEmail: staff.email,
                        staffName: `${staff.firstName} ${staff.lastName}`,
                        clientName: `${client.firstName} ${client.lastName}`,
                        clientAddress: client.address,
                        clientPostcode: client.postcode,
                        visitDate,
                        startTime: body.startTime,
                        endTime: body.endTime,
                        visitType: body.visitType || "personal_care",
                        notes: body.notes,
                        eventType: "assigned",
                    });
                } catch (emailErr) {
                    console.error("Failed to send shift notification email:", emailErr);
                    // Don't throw - shift creation was successful, email failure shouldn't block it
                }
            }
        }

        return NextResponse.json(visits, { status: 201 });
    } catch (err) {
        console.error("POST /api/scheduling error:", err);
        return NextResponse.json({ error: "Failed to create visit(s)" }, { status: 500 });
    }
}
