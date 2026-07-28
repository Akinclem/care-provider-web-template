import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateEventRsvpStatus } from "@/lib/graph";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const bookingId = searchParams.get("bookingId");

    if (!bookingId) {
        return new NextResponse(
            `<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Invalid Request</h2><p>No booking ID provided.</p></body></html>`,
            { headers: { "Content-Type": "text/html" } }
        );
    }

    try {
        const booking = await prisma.interviewBooking.findUnique({
            where: { id: bookingId },
            include: { application: true }
        });

        if (!booking) {
            return new NextResponse(
                `<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Booking Not Found</h2><p>The specified interview booking could not be found.</p></body></html>`,
                { headers: { "Content-Type": "text/html" } }
            );
        }

        // Update database booking status
        await prisma.interviewBooking.update({
            where: { id: bookingId },
            data: { status: "SCHEDULED" }
        });

        // Update Microsoft Graph event attendee status if eventId exists
        if (booking.link) {
            // Find slot or graph event
            const slot = await prisma.interviewSlot.findFirst({
                where: { link: booking.link }
            });
            if (slot && (slot as any).eventId) {
                await updateEventRsvpStatus((slot as any).eventId, `Confirmed by candidate ${booking.application.firstName} ${booking.application.lastName}`);
            }
        }

        const html = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Interview Attendance Confirmed - ${SITE.name}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f4f6f9; color: #1e293b; margin: 0; padding: 40px 20px; display: flex; justify-content: center; align-items: center; min-height: 80vh; }
        .card { background: #ffffff; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.08); padding: 40px; max-width: 500px; text-align: center; width: 100%; }
        .icon { width: 64px; height: 64px; background: #dcfce7; color: #16a34a; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; font-size: 32px; font-weight: bold; }
        h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin: 0 0 12px; }
        p { font-size: 15px; color: #475569; line-height: 1.6; margin: 0 0 24px; }
        .btn { display: inline-block; background: #0056b3; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px; }
    </style>
</head>
<body>
    <div class="card">
        <div class="icon">✓</div>
        <h1>Attendance Confirmed!</h1>
        <p>Thank you, <strong>${booking.application.firstName}</strong>. Your attendance for your upcoming interview with <strong>${SITE.name}</strong> has been confirmed on the calendar.</p>
        ${booking.link ? `<p><a href="${booking.link}" target="_blank" class="btn">🎥 Open Microsoft Teams Meeting</a></p>` : ''}
    </div>
</body>
</html>`;

        return new NextResponse(html, { headers: { "Content-Type": "text/html" } });
    } catch (err: any) {
        console.error("RSVP endpoint error:", err);
        return new NextResponse(
            `<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Error Processing Confirmation</h2><p>${err.message || "An unexpected error occurred."}</p></body></html>`,
            { headers: { "Content-Type": "text/html" } }
        );
    }
}
