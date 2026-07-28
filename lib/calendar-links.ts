/**
 * Generates 1-click web calendar URLs for Google Calendar and Outlook Web.
 */

function formatIsoCompact(date: Date): string {
    return date.toISOString().replace(/-|:|\.\d+/g, "");
}

export function generateGoogleCalendarUrl(params: {
    title: string;
    details: string;
    location: string;
    startAt: Date;
    endAt: Date;
}): string {
    const startStr = formatIsoCompact(params.startAt);
    const endStr = formatIsoCompact(params.endAt);
    const baseUrl = "https://calendar.google.com/calendar/render";
    const searchParams = new URLSearchParams({
        action: "TEMPLATE",
        text: params.title,
        dates: `${startStr}/${endStr}`,
        details: params.details,
        location: params.location
    });
    return `${baseUrl}?${searchParams.toString()}`;
}

export function generateOutlookWebCalendarUrl(params: {
    title: string;
    details: string;
    location: string;
    startAt: Date;
    endAt: Date;
}): string {
    const startStr = params.startAt.toISOString();
    const endStr = params.endAt.toISOString();
    const baseUrl = "https://outlook.office.com/calendar/0/deeplink/compose";
    const searchParams = new URLSearchParams({
        subject: params.title,
        body: params.details,
        location: params.location,
        startdt: startStr,
        enddt: endStr
    });
    return `${baseUrl}?${searchParams.toString()}`;
}
