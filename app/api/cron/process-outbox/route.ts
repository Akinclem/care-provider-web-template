import { NextRequest, NextResponse } from "next/server";
import { verifySystemJob } from "@/lib/security";
import { processOutbox } from "@/lib/email";

export async function GET(req: NextRequest) {
    if (!verifySystemJob(req, "process-outbox")) {
        // Fallback for Vercel/Netlify cron if they only send simple bearer token
        const authHeader = req.headers.get("authorization");
        if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
    }

    try {
        const result = await processOutbox();
        return NextResponse.json(result);
    } catch (error) {
        console.error("Cron process-outbox error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}

