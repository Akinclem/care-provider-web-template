import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePortal } from "@/lib/security";
import { deletePrivateCv } from "@/lib/private-storage";

// GET — Search/Export user data across all tables by email
export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;

    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    if (!email) {
        return NextResponse.json({ error: "Email parameter is required for DSAR search." }, { status: 400 });
    }

    try {
        const [applications, staffRecords, contactEnquiries, chats] = await Promise.all([
            prisma.jobApplication.findMany({ where: { email } }),
            prisma.staff.findMany({ where: { email }, include: { documents: true, onboardingTasks: true } }),
            prisma.contactEnquiry.findMany({ where: { email } }),
            prisma.chatConversation.findMany({ where: { visitorEmail: email }, include: { messages: true } }),
        ]);

        return NextResponse.json({
            email,
            applications,
            staffRecords,
            contactEnquiries,
            chats
        });
    } catch (error) {
        console.error("DSAR Search Error:", error);
        return NextResponse.json({ error: "Failed to perform DSAR search." }, { status: 500 });
    }
}

// DELETE — Erasure request (hard delete)
export async function DELETE(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;

    try {
        const body = await req.json();
        const { email } = body;

        if (!email) {
            return NextResponse.json({ error: "Email parameter is required for DSAR erasure." }, { status: 400 });
        }

        // Delete from ChatConversation
        await prisma.chatConversation.deleteMany({ where: { visitorEmail: email } });
        
        // Delete from ContactEnquiry
        await prisma.contactEnquiry.deleteMany({ where: { email } });

        // Delete from Staff
        const staffRecords = await prisma.staff.findMany({ where: { email }, include: { documents: true } });
        for (const staff of staffRecords) {
            for (const doc of staff.documents) {
                if (doc.filePath) {
                    await deletePrivateCv(doc.filePath).catch(console.error);
                }
            }
            await prisma.staff.delete({ where: { id: staff.id } });
        }

        // Delete from JobApplication
        const applications = await prisma.jobApplication.findMany({ where: { email } });
        for (const app of applications) {
            if (app.cvFilePath) {
                await deletePrivateCv(app.cvFilePath).catch(console.error);
            }
            await prisma.referenceRequest.deleteMany({ where: { applicationId: app.id } });
            await prisma.jobApplication.delete({ where: { id: app.id } });
        }

        return NextResponse.json({ success: true, message: `All data associated with ${email} has been erased.` });
    } catch (error) {
        console.error("DSAR Erasure Error:", error);
        return NextResponse.json({ error: "Failed to perform DSAR erasure." }, { status: 500 });
    }
}
