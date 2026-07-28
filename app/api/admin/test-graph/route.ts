import { NextRequest, NextResponse } from "next/server";
import { requirePortal } from "@/lib/security";
import { getGraphAccessToken, createTeamsMeeting } from "@/lib/graph";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"]);
    if (auth.response) return auth.response;

    const tenantId = process.env.AZURE_TENANT_ID ? "Configured" : "MISSING";
    const clientId = process.env.AZURE_CLIENT_ID ? "Configured" : "MISSING";
    const clientSecret = process.env.AZURE_CLIENT_SECRET ? "Configured" : "MISSING";
    const organiserEmail = process.env.AZURE_ORGANISER_EMAIL || SITE.email || "info@carebusiness.com";

    try {
        const token = await getGraphAccessToken();
        const tokenSnippet = token ? `${token.substring(0, 10)}...` : "NO_TOKEN";

        // Try creating a 1-minute test meeting
        const now = new Date();
        const testEnd = new Date(now.getTime() + 15 * 60 * 1000);
        
        const testMeeting = await createTeamsMeeting({
            subject: "[DIAGNOSTIC TEST] CareBusiness Teams Graph Test",
            description: "<p>Diagnostic test for Microsoft Teams integration.</p>",
            startAt: now,
            endAt: testEnd,
            candidateName: "Test User",
            candidateEmail: organiserEmail
        });

        return NextResponse.json({
            status: "SUCCESS",
            env: { tenantId, clientId, clientSecret, organiserEmail },
            tokenSnippet,
            meetingResult: testMeeting
        });
    } catch (err: any) {
        return NextResponse.json({
            status: "ERROR",
            env: { tenantId, clientId, clientSecret, organiserEmail },
            error: err.message || String(err)
        }, { status: 500 });
    }
}
