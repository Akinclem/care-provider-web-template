import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseReferenceSubmission, verifyReferenceToken } from "@/lib/references";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ token: string }> }
) {
    try {
        const { token } = await params;
        const requestId = verifyReferenceToken(token);
        
        if (!requestId) {
            return NextResponse.json({ error: "Invalid or expired reference token" }, { status: 401 });
        }

        const referenceRequest = await prisma.referenceRequest.findUnique({
            where: { id: requestId },
            select: { id: true, applicantName: true, applicantRole: true, status: true }
        });

        if (!referenceRequest) {
            return NextResponse.json({ error: "Reference request not found" }, { status: 404 });
        }

        return NextResponse.json(referenceRequest, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Failed to load reference" }, { status: 500 });
    }
}

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ token: string }> }
) {
    try {
        const { token } = await params;
        const requestId = verifyReferenceToken(token);
        
        if (!requestId) {
            return NextResponse.json({ error: "Invalid or expired reference token" }, { status: 401 });
        }

        const body = await req.json();
        body.token = token; // ensure token is in the body for the parser
        
        const parsed = parseReferenceSubmission(body);
        
        if (!parsed) {
            return NextResponse.json({ error: "Invalid reference submission format" }, { status: 400 });
        }

        const referenceRequest = await prisma.referenceRequest.findUnique({
            where: { id: requestId }
        });

        if (!referenceRequest) {
            return NextResponse.json({ error: "Reference request not found" }, { status: 404 });
        }

        if (referenceRequest.status === "COMPLETED") {
            return NextResponse.json({ error: "Reference already submitted" }, { status: 409 });
        }

        // Save reference submission
        await prisma.referenceRequest.update({
            where: { id: requestId },
            data: {
                ...parsed.responses,
                refereeConfirmDate: new Date().toISOString(),
                status: "COMPLETED",
                completedAt: new Date(),
            }
        });

        return NextResponse.json({ success: true }, { status: 200 });

    } catch (error) {
        console.error("Reference submission error:", error);
        return NextResponse.json({ error: "Failed to submit reference" }, { status: 500 });
    }
}
