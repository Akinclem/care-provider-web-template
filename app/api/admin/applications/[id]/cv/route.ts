import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readPrivateCv, safeDownloadName } from "@/lib/private-storage";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { generateApplicationCvPdfBuffer } from "@/lib/pdf-generators";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;

    const { id } = await params;
    const application = await prisma.jobApplication.findUnique({ where: { id } });

    if (!application) {
        return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // Try reading uploaded physical file if locator exists
    if (application.cvFilePath && !application.cvFilePath.startsWith("synthetic:")) {
        const cv = await readPrivateCv(application.cvFilePath).catch(() => null);
        if (cv) {
            return new NextResponse(new Uint8Array(cv.data), {
                headers: {
                    "Content-Type": cv.contentType,
                    "Content-Disposition": `attachment; filename="${safeDownloadName(application.cvFileName, cv.extension)}"`,
                    "Content-Length": cv.data.length.toString(),
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                },
            });
        }
    }

    // Fallback: Dynamically generate structured Candidate Profile & Application CV PDF
    const pdfBuffer = await generateApplicationCvPdfBuffer(application);
    const safeName = `${application.firstName}_${application.lastName}`.replace(/[^a-zA-Z0-9]/g, "_");
    const filename = `${safeName}_Candidate_CV.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
        headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${filename}"`,
            "Content-Length": pdfBuffer.length.toString(),
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
        },
    });
}
