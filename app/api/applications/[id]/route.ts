import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const application = await prisma.jobApplication.findUnique({
            where: { id: params.id },
        });
        if (!application) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        return NextResponse.json(application);
    } catch {
        return NextResponse.json(
            { error: "Failed to fetch application." },
            { status: 500 }
        );
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await req.json();
        const { status, interviewDate, interviewNotes, adminNotes } = body;

        const application = await prisma.jobApplication.update({
            where: { id: params.id },
            data: {
                ...(status !== undefined && { status }),
                ...(interviewDate !== undefined && {
                    interviewDate: interviewDate ? new Date(interviewDate) : null,
                }),
                ...(interviewNotes !== undefined && { interviewNotes }),
                ...(adminNotes !== undefined && { adminNotes }),
            },
        });

        return NextResponse.json(application);
    } catch {
        return NextResponse.json(
            { error: "Failed to update application." },
            { status: 500 }
        );
    }
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await prisma.jobApplication.delete({
            where: { id: params.id },
        });
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json(
            { error: "Failed to delete application." },
            { status: 500 }
        );
    }
}
