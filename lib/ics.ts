import { format } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";

export interface IcsEventParams {
    id: string; // unique ID
    startAt: Date;
    endAt: Date;
    summary: string;
    description?: string;
    location?: string;
    organiserName: string;
    organiserEmail: string;
    attendeeName: string;
    attendeeEmail: string;
    timezone?: string; // defaults to Europe/London
}

function foldLine(line: string): string {
    const MAX_LINE_LEN = 75;
    let folded = "";
    let currentIndex = 0;

    while (currentIndex < line.length) {
        if (currentIndex === 0) {
            folded += line.substring(currentIndex, currentIndex + MAX_LINE_LEN) + "\r\n";
            currentIndex += MAX_LINE_LEN;
        } else {
            folded += " " + line.substring(currentIndex, currentIndex + MAX_LINE_LEN - 1) + "\r\n";
            currentIndex += MAX_LINE_LEN - 1;
        }
    }
    return folded.trimEnd();
}

/**
 * Generates an iCalendar (.ics) string.
 * It enforces the specified timezone (e.g. Europe/London) to handle UK DST shifts correctly.
 */
export function generateIcs(event: IcsEventParams): string {
    const tz = event.timezone || "Europe/London";
    const now = new Date();

    // Format dates as YYYYMMDDTHHmmss without the Z, but bound to the TZID
    const dtStart = formatInTimeZone(event.startAt, tz, "yyyyMMdd'T'HHmmss");
    const dtEnd = formatInTimeZone(event.endAt, tz, "yyyyMMdd'T'HHmmss");
    const dtStamp = formatInTimeZone(now, "UTC", "yyyyMMdd'T'HHmmss'Z'");

    const escapeText = (text: string) => {
        return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    };

    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Care Business Group//Recruitment Portal//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:REQUEST",
        "BEGIN:VEVENT",
        `UID:${event.id}@carebusiness.com`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART;TZID=${tz}:${dtStart}`,
        `DTEND;TZID=${tz}:${dtEnd}`,
        `ORGANIZER;CN="${escapeText(event.organiserName)}":mailto:${event.organiserEmail}`,
        `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE;CN="${escapeText(event.attendeeName)}":mailto:${event.attendeeEmail}`,
        `SUMMARY:${escapeText(event.summary)}`,
        `DESCRIPTION:${escapeText(event.description || "")}`,
    ];

    if (event.location) {
        lines.push(`LOCATION:${escapeText(event.location)}`);
    }

    lines.push(
        "STATUS:CONFIRMED",
        "SEQUENCE:0",
        "BEGIN:VALARM",
        "TRIGGER:-PT15M",
        "ACTION:DISPLAY",
        "DESCRIPTION:Reminder",
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR"
    );

    return lines.map(foldLine).join("\r\n") + "\r\n";
}
