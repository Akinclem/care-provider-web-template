import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { SITE } from "@/lib/constants";
import fs from "fs/promises";
import path from "path";

type PdfLineState = {
    page: ReturnType<PDFDocument["addPage"]>;
    y: number;
};

type FormField = {
    label: string;
    value: string;
    fullWidth?: boolean;
};

function sanitizeForPdf(value: unknown, maxLen = 2000): string {
    if (value === null || value === undefined) return "-";
    const text = String(value).replace(/\s+/g, " ").trim();
    if (!text) return "-";
    return text.length > maxLen ? `${text.slice(0, maxLen)}...` : text;
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await requirePortal(req, RECRUITMENT_ROLES);
        if (auth.response) return auth.response;

        const { id } = await params;
        const refReq = await prisma.referenceRequest.findUnique({
            where: { id },
            include: { application: true },
        });

        if (!refReq) {
            return NextResponse.json({ error: "Reference request not found" }, { status: 404 });
        }

        const pdfDoc = await PDFDocument.create();
        const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

        const pageWidth = 595.28;
        const pageHeight = 841.89;
        const margin = 48;
        const bodySize = 10;
        const lineHeight = 14;
        const contentWidth = pageWidth - margin * 2;

        // Try to load logo image
        let logoImage: any = null;
        try {
            const logoPath = path.join(process.cwd(), "public", "care_logo_transparent.png");
            const logoBytes = await fs.readFile(logoPath);
            logoImage = await pdfDoc.embedPng(logoBytes);
        } catch (e) {
            console.error("[download-pdf] Failed to load logo image:", e);
        }

        const candidateName = refReq.application ? `${refReq.application.firstName} ${refReq.application.lastName}` : "Applicant";
        const roleApplied = refReq.application?.role || "Care Position";

        // First page is the Cover Page
        const coverPage = pdfDoc.addPage([pageWidth, pageHeight]);

        // Draw watermark on Cover Page
        if (logoImage) {
            const scaledWatermark = logoImage.scale(320 / logoImage.width);
            coverPage.drawImage(logoImage, {
                x: (pageWidth - scaledWatermark.width) / 2,
                y: (pageHeight - scaledWatermark.height) / 2,
                width: scaledWatermark.width,
                height: scaledWatermark.height,
                opacity: 0.03,
            });
        }

        // Draw large logo on top middle of Cover Page
        if (logoImage) {
            const scaledLogo = logoImage.scale(200 / logoImage.width);
            coverPage.drawImage(logoImage, {
                x: (pageWidth - scaledLogo.width) / 2,
                y: pageHeight - margin - 150,
                width: scaledLogo.width,
                height: scaledLogo.height,
            });
        } else {
            coverPage.drawText("Care Business Group", {
                x: (pageWidth - fontBold.widthOfTextAtSize("Care Business Group", 16)) / 2,
                y: pageHeight - margin - 120,
                size: 16,
                font: fontBold,
                color: rgb(0.08, 0.16, 0.3),
            });
        }

        // Heading in middle: CONFIDENTIAL EMPLOYMENT REFERENCE PACK
        const packHeading = "EMPLOYMENT REFERENCE PACK";
        const headingWidth = fontBold.widthOfTextAtSize(packHeading, 20);
        coverPage.drawText(packHeading, {
            x: (pageWidth - headingWidth) / 2,
            y: pageHeight / 2 + 10,
            size: 20,
            font: fontBold,
            color: rgb(0.08, 0.16, 0.3),
        });

        const subTitleText = "Confidential Reference Report & Compliance Verification";
        const subTitleWidth = fontItalic.widthOfTextAtSize(subTitleText, 10);
        coverPage.drawText(subTitleText, {
            x: (pageWidth - subTitleWidth) / 2,
            y: pageHeight / 2 - 8,
            size: 10,
            font: fontItalic,
            color: rgb(0.4, 0.45, 0.5),
        });

        // Box details on cover
        const coverBoxY = pageHeight / 2 - 120;
        coverPage.drawRectangle({
            x: margin + 20,
            y: coverBoxY,
            width: contentWidth - 40,
            height: 95,
            borderWidth: 0.8,
            borderColor: rgb(0.8, 0.83, 0.88),
            color: rgb(0.98, 0.98, 0.99),
        });

        function drawCoverBoxLine(label: string, value: string, yOffset: number) {
            coverPage.drawText(`${label}: `, { x: margin + 35, y: coverBoxY + yOffset, size: 9, font: fontBold, color: rgb(0.2, 0.25, 0.35) });
            const lWidth = fontBold.widthOfTextAtSize(`${label}: `, 9);
            coverPage.drawText(value, { x: margin + 35 + lWidth, y: coverBoxY + yOffset, size: 9, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });
        }

        drawCoverBoxLine("Applicant Name", candidateName, 74);
        drawCoverBoxLine("Role Applied For", roleApplied, 56);
        drawCoverBoxLine("Referee Name", `${refReq.refereeName} (${refReq.refereeOrg})`, 38);
        drawCoverBoxLine("Reference Request ID", refReq.id, 20);

        // Cover Page Footer - Clean 2-line layout
        const coverFooterY = 36;
        coverPage.drawLine({
            start: { x: margin, y: coverFooterY + 18 },
            end: { x: pageWidth - margin, y: coverFooterY + 18 },
            thickness: 0.5,
            color: rgb(0.8, 0.82, 0.86),
        });

        const coverFooterText = `${SITE.name}  •  ${SITE.address}`;
        const coverTextWidth = fontRegular.widthOfTextAtSize(coverFooterText, 8);
        coverPage.drawText(coverFooterText, {
            x: (pageWidth - coverTextWidth) / 2,
            y: coverFooterY + 4,
            size: 8,
            font: fontRegular,
            color: rgb(0.35, 0.4, 0.48),
        });

        const coverContactText = `Tel: ${SITE.phoneDisplay}    |    Email: ${SITE.email}    |    www.carebusiness.com`;
        const coverContactWidth = fontRegular.widthOfTextAtSize(coverContactText, 8);
        coverPage.drawText(coverContactText, {
            x: (pageWidth - coverContactWidth) / 2,
            y: coverFooterY - 8,
            size: 8,
            font: fontRegular,
            color: rgb(0.35, 0.4, 0.48),
        });

        // Set up subsequent page helper function
        function createPage() {
            const page = pdfDoc.addPage([pageWidth, pageHeight]);

            // Draw faded watermark in the middle of the page
            if (logoImage) {
                const scaledWatermark = logoImage.scale(320 / logoImage.width);
                page.drawImage(logoImage, {
                    x: (pageWidth - scaledWatermark.width) / 2,
                    y: (pageHeight - scaledWatermark.height) / 2,
                    width: scaledWatermark.width,
                    height: scaledWatermark.height,
                    opacity: 0.035,
                });
            }

            // Draw clean 3-column footer at bottom
            const footerY = 24;
            page.drawLine({
                start: { x: margin, y: footerY + 12 },
                end: { x: pageWidth - margin, y: footerY + 12 },
                thickness: 0.4,
                color: rgb(0.85, 0.87, 0.9),
            });

            // Left column: Site Name
            page.drawText(SITE.name.toUpperCase(), {
                x: margin,
                y: footerY,
                size: 7.5,
                font: fontBold,
                color: rgb(0.2, 0.25, 0.35),
            });

            // Center column: Phone, Email, Domain
            const footerCenterText = `Tel: ${SITE.phoneDisplay}  •  ${SITE.email}  •  www.carebusiness.com`;
            const textWidth = fontRegular.widthOfTextAtSize(footerCenterText, 7);
            page.drawText(footerCenterText, {
                x: (pageWidth - textWidth) / 2,
                y: footerY,
                size: 7,
                font: fontRegular,
                color: rgb(0.45, 0.5, 0.58),
            });

            // Right column: Page Number
            const pageCount = pdfDoc.getPageCount();
            const pageNumText = `Page ${pageCount}`;
            const pageNumWidth = fontRegular.widthOfTextAtSize(pageNumText, 7.5);
            page.drawText(pageNumText, {
                x: pageWidth - margin - pageNumWidth,
                y: footerY,
                size: 7.5,
                font: fontRegular,
                color: rgb(0.45, 0.5, 0.58),
            });

            return page;
        }

        let state: PdfLineState = {
            page: createPage(),
            y: pageHeight - margin,
        };

        function drawSectionGrid(title: string, fields: FormField[]) {
            type LayoutRow = {
                cols: FormField[];
                height: number;
            };

            const layoutRows: LayoutRow[] = [];
            let currentCols: FormField[] = [];

            for (const field of fields) {
                if (field.fullWidth) {
                    if (currentCols.length > 0) {
                        layoutRows.push({ cols: currentCols, height: 28 });
                        currentCols = [];
                    }
                    const estimateLines = Math.ceil(fontRegular.widthOfTextAtSize(field.value || "", 8.5) / (contentWidth - 16));
                    const height = (field.value || "").length > 80 ? Math.max(28, 12 + estimateLines * 11) : 28;
                    layoutRows.push({ cols: [field], height });
                } else {
                    currentCols.push(field);
                    if (currentCols.length === 2) {
                        layoutRows.push({ cols: currentCols, height: 28 });
                        currentCols = [];
                    }
                }
            }
            if (currentCols.length > 0) {
                layoutRows.push({ cols: currentCols, height: 28 });
            }

            const totalGridHeight = layoutRows.reduce((sum, r) => sum + r.height, 0);
            const neededHeight = 24 + totalGridHeight + 15;

            const footerReserve = 45;
            if (state.y - neededHeight < margin + footerReserve) {
                state.page = createPage();
                state.y = pageHeight - margin;
            }

            state.y -= 12;
            state.page.drawText(title.toUpperCase(), {
                x: margin,
                y: state.y,
                size: 11,
                font: fontBold,
                color: rgb(0.08, 0.16, 0.3),
            });
            state.y -= 12;

            let currentY = state.y;

            for (const r of layoutRows) {
                const rowHeight = r.height;
                const nextY = currentY - rowHeight;

                state.page.drawRectangle({
                    x: margin,
                    y: nextY,
                    width: contentWidth,
                    height: rowHeight,
                    borderWidth: 0.5,
                    borderColor: rgb(0.8, 0.82, 0.86),
                    color: rgb(0.98, 0.98, 0.99),
                });

                if (r.cols.length === 1) {
                    const field = r.cols[0];
                    state.page.drawText(field.label.toUpperCase(), {
                        x: margin + 8,
                        y: currentY - 9,
                        size: 7,
                        font: fontBold,
                        color: rgb(0.45, 0.5, 0.58),
                    });

                    const valStr = field.value || "-";
                    const words = valStr.split(/\s+/);
                    let line = "";
                    let textY = currentY - 19;

                    for (const w of words) {
                        const testLine = line ? `${line} ${w}` : w;
                        if (fontRegular.widthOfTextAtSize(testLine, 8.5) > contentWidth - 16) {
                            state.page.drawText(line, {
                                x: margin + 8,
                                y: textY,
                                size: 8.5,
                                font: fontRegular,
                                color: rgb(0.12, 0.15, 0.2),
                            });
                            line = w;
                            textY -= 10;
                        } else {
                            line = testLine;
                        }
                    }
                    if (line) {
                        state.page.drawText(line, {
                            x: margin + 8,
                            y: textY,
                            size: 8.5,
                            font: fontRegular,
                            color: rgb(0.12, 0.15, 0.2),
                        });
                    }
                } else {
                    const colWidth = contentWidth / 2;
                    for (let cIdx = 0; cIdx < r.cols.length; cIdx++) {
                        const field = r.cols[cIdx];
                        const cellX = margin + cIdx * colWidth;

                        if (cIdx > 0) {
                            state.page.drawLine({
                                start: { x: cellX, y: currentY },
                                end: { x: cellX, y: nextY },
                                thickness: 0.5,
                                color: rgb(0.8, 0.82, 0.86),
                            });
                        }

                        state.page.drawText(field.label.toUpperCase(), {
                            x: cellX + 8,
                            y: currentY - 9,
                            size: 7,
                            font: fontBold,
                            color: rgb(0.45, 0.5, 0.58),
                        });

                        const valStr = field.value || "-";
                        const words = valStr.split(/\s+/);
                        let line = "";
                        let textY = currentY - 19;

                        for (const w of words) {
                            const testLine = line ? `${line} ${w}` : w;
                            if (fontRegular.widthOfTextAtSize(testLine, 8.5) > colWidth - 16) {
                                state.page.drawText(line, {
                                    x: cellX + 8,
                                    y: textY,
                                    size: 8.5,
                                    font: fontRegular,
                                    color: rgb(0.12, 0.15, 0.2),
                                });
                                line = w;
                                textY -= 10;
                            } else {
                                line = testLine;
                            }
                        }
                        if (line) {
                            state.page.drawText(line, {
                                x: cellX + 8,
                                y: textY,
                                size: 8.5,
                                font: fontRegular,
                                color: rgb(0.12, 0.15, 0.2),
                            });
                        }
                    }
                }

                currentY = nextY;
            }

            state.y = currentY;
        }

        // Section 1: Applicant Details
        drawSectionGrid("1. Applicant Information", [
            { label: "Applicant Name", value: sanitizeForPdf(candidateName) },
            { label: "Position Applied For", value: sanitizeForPdf(roleApplied) },
            { label: "Applicant Email", value: sanitizeForPdf(refReq.application?.email) },
            { label: "Application ID", value: sanitizeForPdf(refReq.applicationId) },
        ]);

        // Section 2: Referee Information
        drawSectionGrid("2. Referee Details", [
            { label: "Referee Name", value: sanitizeForPdf(refReq.refereeName) },
            { label: "Organisation", value: sanitizeForPdf(refReq.refereeOrg) },
            { label: "Relationship", value: sanitizeForPdf(refReq.refereeRelation) },
            { label: "Referee Email", value: sanitizeForPdf(refReq.refereeEmail) },
            { label: "Referee Phone", value: sanitizeForPdf(refReq.refereePhone) },
            { label: "Reference Type", value: refReq.isEmployer ? "Employment / Professional" : "Character Reference" },
        ]);

        // Section 3: Status & Dates
        drawSectionGrid("3. Reference Status & Lifecycle", [
            { label: "Completion Status", value: sanitizeForPdf(refReq.status) },
            { label: "Date Requested", value: refReq.sentAt ? new Date(refReq.sentAt).toLocaleDateString("en-GB") : "-" },
            { label: "Date Opened", value: refReq.openedAt ? new Date(refReq.openedAt).toLocaleString("en-GB") : "-" },
            { label: "Date Completed", value: refReq.completedAt ? new Date(refReq.completedAt).toLocaleString("en-GB") : "-" },
        ]);

        if (refReq.status === "COMPLETED") {
            // Section 4: Verified Employment Details
            drawSectionGrid("4. Verified Employment Details", [
                { label: "Job Title Held", value: sanitizeForPdf(refReq.jobTitle) },
                { label: "Reason for Leaving", value: sanitizeForPdf(refReq.reasonForLeaving) },
                { label: "Employment Start Date", value: sanitizeForPdf(refReq.employmentStartDate) },
                { label: "Employment End Date", value: sanitizeForPdf(refReq.employmentEndDate) },
                { label: "Key Duties & Responsibilities", value: sanitizeForPdf(refReq.dutiesDescription, 4000), fullWidth: true },
            ]);

            // Section 5: Performance Evaluation Grid
            drawSectionGrid("5. Performance & Conduct Evaluation", [
                { label: "Attendance Record", value: sanitizeForPdf(refReq.attendanceRating?.toUpperCase()) },
                { label: "Punctuality", value: sanitizeForPdf(refReq.punctualityRating?.toUpperCase()) },
                { label: "Competence & Capability", value: sanitizeForPdf(refReq.competenceRating?.toUpperCase()) },
                { label: "Professional Conduct", value: sanitizeForPdf(refReq.conductRating?.toUpperCase()) },
                { label: "Teamwork & Collaboration", value: sanitizeForPdf(refReq.teamworkRating?.toUpperCase()) },
                { label: "Reliability & Integrity", value: sanitizeForPdf(refReq.reliabilityRating?.toUpperCase()) },
            ]);

            // Section 6: Safeguarding & Compliance Checks
            const suitabilityLabel = refReq.suitableForVulnerableAdults === "yes" ? "YES - Fully Suitable" :
                refReq.suitableForVulnerableAdults === "no" ? "NO - Not Suitable" :
                refReq.suitableForVulnerableAdults === "with_reservations" ? "With Reservations" : "-";

            drawSectionGrid("6. Safeguarding & Compliance Checks", [
                { label: "Would Re-employ Candidate?", value: refReq.wouldReemploy ? "YES" : "NO" },
                { label: "Suitable for Vulnerable Adults", value: suitabilityLabel },
                { label: "Safeguarding Protection Concerns", value: refReq.safeguardingConcerns ? "YES - CONCERNS REPORTED" : "None Reported" },
                { label: "Disciplinary Actions / Investigations", value: refReq.disciplinaryActions ? "YES - DISCIPLINARY RECORD" : "None Reported" },
                ...(refReq.safeguardingDetails ? [{ label: "Safeguarding Concern Details", value: sanitizeForPdf(refReq.safeguardingDetails, 2000), fullWidth: true }] : []),
                ...(refReq.disciplinaryDetails ? [{ label: "Disciplinary Action Details", value: sanitizeForPdf(refReq.disciplinaryDetails, 2000), fullWidth: true }] : []),
            ]);

            // Section 7: Overall Recommendation & Verification
            const recLabel = (refReq.overallRecommendation || "-").replace(/_/g, " ").toUpperCase();
            drawSectionGrid("7. Overall Recommendation & Signature Audit", [
                { label: "Overall Recommendation", value: recLabel },
                { label: "Electronic Signature", value: sanitizeForPdf(refReq.refereeSignature || refReq.refereeName) },
                { label: "Signature Date & Time", value: refReq.refereeConfirmDate ? new Date(refReq.refereeConfirmDate).toLocaleString("en-GB") : new Date().toLocaleString("en-GB") },
                { label: "Verification Standard", value: "Submitted via Care Business Secure Referee Portal" },
                ...(refReq.additionalComments ? [{ label: "Additional Referee Comments", value: sanitizeForPdf(refReq.additionalComments, 3000), fullWidth: true }] : []),
            ]);
        }

        const pdfBytes = await pdfDoc.save();
        const safeName = `${refReq.refereeName}_${candidateName}`.replace(/[^a-zA-Z0-9]/g, "_");
        const filename = `Reference_Pack_${safeName}.pdf`;

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="${filename}"`,
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[download-pdf] Failed to generate reference PDF:", message);
        return NextResponse.json({ error: "Failed to generate reference PDF." }, { status: 500 });
    }
}
