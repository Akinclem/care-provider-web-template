import { SITE } from "./constants";

let cachedToken: string | null = null;
let tokenExpiry = 0;

/**
 * Request an access token from Microsoft Identity Platform using client credentials.
 * Caches the token to avoid round-trips.
 */
export async function getGraphAccessToken(): Promise<string> {
    const tenantId = process.env.AZURE_TENANT_ID;
    const clientId = process.env.AZURE_CLIENT_ID;
    const clientSecret = process.env.AZURE_CLIENT_SECRET;

    if (!tenantId || !clientId || !clientSecret) {
        throw new Error("Microsoft Graph credentials are not fully configured in environment.");
    }

    const now = Date.now();
    if (cachedToken && tokenExpiry > now + 60000) {
        return cachedToken;
    }

    const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;
    const body = new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
        scope: "https://graph.microsoft.com/.default"
    });

    const res = await fetch(tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString()
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Failed to acquire Microsoft Graph token: ${res.statusText} - ${errText}`);
    }

    const data = await res.json() as { access_token: string; expires_in: number };
    cachedToken = data.access_token;
    tokenExpiry = now + data.expires_in * 1000;
    return cachedToken;
}

interface CreateTeamsMeetingParams {
    subject: string;
    description: string;
    startAt: Date;
    endAt: Date;
    candidateName: string;
    candidateEmail: string;
}

interface GraphEventResult {
    eventId: string;
    teamsLink: string;
    locationName: string;
}

/**
 * Extract Teams join URL from Graph event response or fallback to direct onlineMeetings endpoint.
 */
async function extractOrGenerateTeamsLink(
    token: string,
    organiserEmail: string,
    eventData: any,
    params: CreateTeamsMeetingParams
): Promise<string> {
    // 1. Check onlineMeeting.joinUrl, onlineMeeting.joinWebUrl, or onlineMeetingUrl
    let teamsLink =
        eventData?.onlineMeeting?.joinUrl ||
        eventData?.onlineMeeting?.joinWebUrl ||
        eventData?.onlineMeetingUrl ||
        "";

    // 2. Check if embedded in HTML body content
    if (!teamsLink && eventData?.body?.content) {
        const match = eventData.body.content.match(/href=["'](https:\/\/[^"']*(?:teams\.microsoft\.com|teams\.live\.com)\/[^"']+)["']/i);
        if (match && match[1]) {
            teamsLink = match[1];
        }
    }

    // 3. Fallback: Call POST /users/{organiserEmail}/onlineMeetings directly
    if (!teamsLink) {
        try {
            const meetingUrl = `https://graph.microsoft.com/v1.0/users/${organiserEmail}/onlineMeetings`;
            const meetingBody = {
                startDateTime: params.startAt.toISOString(),
                endDateTime: params.endAt.toISOString(),
                subject: params.subject
            };
            const meetingRes = await fetch(meetingUrl, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(meetingBody)
            });
            if (meetingRes.ok) {
                const meetingData = await meetingRes.json() as { joinWebUrl?: string; joinUrl?: string };
                teamsLink = meetingData.joinWebUrl || meetingData.joinUrl || "";
            } else {
                console.error("Direct onlineMeetings call status:", meetingRes.status, await meetingRes.text());
            }
        } catch (err) {
            console.error("Direct onlineMeetings creation error:", err);
        }
    }

    return teamsLink;
}

/**
 * Creates an event on the organizer's calendar and generates a Teams join link.
 * Suppresses Exchange's automated raw invite email via sendInvitations=none so candidate receives only 1 styled email.
 */
export async function createTeamsMeeting(params: CreateTeamsMeetingParams): Promise<GraphEventResult> {
    const token = await getGraphAccessToken();
    const organiserEmail = process.env.AZURE_ORGANISER_EMAIL || SITE.email || "info@carebusiness.com";

    // sendInvitations=none prevents Microsoft Exchange from firing a duplicate raw email to the candidate
    const eventUrl = `https://graph.microsoft.com/v1.0/users/${organiserEmail}/calendar/events?sendInvitations=none`;

    const body = {
        subject: params.subject,
        body: {
            contentType: "HTML",
            content: params.description
        },
        start: {
            dateTime: params.startAt.toISOString().split(".")[0], // Formats to YYYY-MM-DDTHH:mm:ss
            timeZone: "UTC"
        },
        end: {
            dateTime: params.endAt.toISOString().split(".")[0],
            timeZone: "UTC"
        },
        location: {
            displayName: "Microsoft Teams Meeting"
        },
        isOnlineMeeting: true,
        onlineMeetingProvider: "teamsForBusiness"
    };

    let res = await fetch(eventUrl, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            "Prefer": 'outlook.timezone="UTC"'
        },
        body: JSON.stringify(body)
    });

    let data: any = null;

    if (!res.ok) {
        const primaryError = await res.text();
        console.warn(`Primary Graph online meeting event creation warning (${res.status}): ${primaryError}. Retrying standard calendar event...`);

        // Fallback: retry creating standard calendar event without isOnlineMeeting requirement
        const fallbackBody = {
            ...body,
            isOnlineMeeting: false,
            onlineMeetingProvider: undefined
        };

        const retryRes = await fetch(eventUrl, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
                "Prefer": 'outlook.timezone="UTC"'
            },
            body: JSON.stringify(fallbackBody)
        });

        if (!retryRes.ok) {
            const errText = await retryRes.text();
            throw new Error(`Failed to create calendar event on Microsoft Graph: ${retryRes.statusText} - ${errText}`);
        }

        data = await retryRes.json();
    } else {
        data = await res.json();
    }

    const teamsLink = await extractOrGenerateTeamsLink(token, organiserEmail, data, params);

    return {
        eventId: data.id,
        teamsLink,
        locationName: teamsLink || "Microsoft Teams Meeting"
    };
}

/**
 * Updates calendar event status for RSVP or confirmation on Microsoft Graph.
 */
export async function updateEventRsvpStatus(eventId: string, comment?: string): Promise<boolean> {
    try {
        const token = await getGraphAccessToken();
        const organiserEmail = process.env.AZURE_ORGANISER_EMAIL || SITE.email || "info@carebusiness.com";
        const url = `https://graph.microsoft.com/v1.0/users/${organiserEmail}/events/${eventId}/accept`;
        const res = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ comment: comment || "Candidate confirmed interview attendance.", sendResponse: false })
        });
        return res.ok;
    } catch (err) {
        console.error("Failed to update event RSVP status on Graph API:", err);
        return false;
    }
}

interface CreateInPersonAssessmentParams {
    subject: string;
    description: string;
    startAt: Date;
    endAt: Date;
    clientName: string;
    clientEmail: string;
    locationAddress: string;
}

/**
 * Creates an in-person assessment event on the manager's Outlook calendar.
 */
export async function createInPersonAssessmentEvent(params: CreateInPersonAssessmentParams): Promise<{ eventId: string }> {
    const token = await getGraphAccessToken();
    const organiserEmail = process.env.AZURE_ORGANISER_EMAIL || SITE.email || "info@carebusiness.com";

    const eventUrl = `https://graph.microsoft.com/v1.0/users/${organiserEmail}/calendar/events?sendInvitations=none`;

    const body = {
        subject: params.subject,
        body: {
            contentType: "HTML",
            content: params.description
        },
        start: {
            dateTime: params.startAt.toISOString().split(".")[0],
            timeZone: "UTC"
        },
        end: {
            dateTime: params.endAt.toISOString().split(".")[0],
            timeZone: "UTC"
        },
        location: {
            displayName: params.locationAddress
        },
        attendees: [
            {
                emailAddress: {
                    address: params.clientEmail,
                    name: params.clientName
                },
                type: "required"
            }
        ],
        isOnlineMeeting: false
    };

    const res = await fetch(eventUrl, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            "Prefer": 'outlook.timezone="UTC"'
        },
        body: JSON.stringify(body)
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Failed to create in-person calendar event on Microsoft Graph: ${res.statusText} - ${errText}`);
    }

    const data = await res.json() as { id: string };
    return { eventId: data.id };
}
