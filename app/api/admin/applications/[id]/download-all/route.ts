import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatApplicationSummary } from "@/lib/application-utils";
import archiver from "archiver";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { readPrivateCv, safeDownloadName } from "@/lib/private-storage";
import { 
    generateApplicationCvPdfBuffer, 
    generateOfferPdfBuffer, 
    generateReferencePdfBuffer 
} from "@/lib/pdf-generators";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const auth = await requirePortal(req, RECRUITMENT_ROLES);
        if (auth.response) return auth.response;

        const application = await prisma.jobApplication.findUnique({
            where: { id },
            include: {
                offers: { orderBy: { createdAt: "desc" } },
                referenceRequests: { orderBy: { createdAt: "desc" } },
                staff: { include: { documents: true } },
            },
        });

        if (!application) {
            return NextResponse.json({ error: "Application not found" }, { status: 404 });
        }

        const archive = archiver("zip", { zlib: { level: 9 } });

        // 1. Candidate Application Summary & Structured CV PDF
        try {
            const cvPdfBuffer = await generateApplicationCvPdfBuffer(application);
            archive.append(cvPdfBuffer, { name: "01_Candidate_Application_CV_Summary.pdf" });
        } catch (e) {
            console.error("[download-all] Failed to generate CV PDF:", e);
        }

        // 3. Original Uploaded CV File (if present)
        if (application.cvFilePath && !application.cvFilePath.startsWith("synthetic:")) {
            const cv = await readPrivateCv(application.cvFilePath).catch(() => null);
            if (cv) {
                archive.append(cv.data, { name: `02_Original_Uploaded_CV_${safeDownloadName(application.cvFileName, cv.extension)}` });
            }
        }

        // 4. Offer Letter PDF (if offer exists)
        if (application.offers && application.offers.length > 0) {
            try {
                const offerPdfBuffer = await generateOfferPdfBuffer(application, application.offers[0]);
                archive.append(offerPdfBuffer, { name: "03_Signed_Conditional_Offer_Letter.pdf" });
            } catch (e) {
                console.error("[download-all] Failed to generate offer PDF:", e);
            }
        }

        // 5. Reference Reports PDFs
        const completedRefs = application.referenceRequests.filter((r) => r.status === "COMPLETED");
        for (let i = 0; i < completedRefs.length; i++) {
            const ref = completedRefs[i];
            try {
                const refPdfBuffer = await generateReferencePdfBuffer(ref);
                const safeRefName = `${ref.refereeName || "Referee"}`.replace(/[^a-zA-Z0-9]/g, "_");
                archive.append(refPdfBuffer, { name: `04_Reference_Report_${i + 1}_${safeRefName}.pdf` });
            } catch (e) {
                console.error("[download-all] Failed to generate reference PDF:", e);
            }
        }

        // 6. HR Staff Documents (if staff record created)
        if (application.staff?.documents) {
            for (const doc of application.staff.documents) {
                if (doc.filePath) {
                    const docData = await readPrivateCv(doc.filePath).catch(() => null);
                    if (docData) {
                        const safeDocName = `${doc.category}_${doc.name}`.replace(/[^a-zA-Z0-9]/g, "_");
                        archive.append(docData.data, { name: `05_HR_Doc_${safeDocName}${docData.extension}` });
                    }
                }
            }
        }

        // Finalize & collect zip buffer
        const zipBuffer = await new Promise<Buffer>((resolve, reject) => {
            const chunks: Buffer[] = [];
            archive.on("data", (chunk) => chunks.push(chunk));
            archive.on("end", () => resolve(Buffer.concat(chunks)));
            archive.on("error", (err) => reject(err));
            archive.finalize();
        });

        const safeCandidateName = `${application.firstName}_${application.lastName}`.replace(/[^a-zA-Z0-9]/g, "_");
        const filename = `${safeCandidateName}_Full_Compliance_Pack_${new Date().toISOString().split("T")[0]}.zip`;

        return new NextResponse(new Uint8Array(zipBuffer), {
            headers: {
                "Content-Type": "application/zip",
                "Content-Disposition": `attachment; filename="${filename}"`,
                "Content-Length": zipBuffer.length.toString(),
                "Cache-Control": "no-store",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (error) {
        console.error("[Download API] Error generating pack:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
