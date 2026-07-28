import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { SITE } from "@/lib/constants";
import fs from "fs/promises";
import path from "path";

function parseJSON<T>(value: string | null, fallback: T): T {
    if (!value) return fallback;
    try {
        return JSON.parse(value) as T;
    } catch {
        return fallback;
    }
}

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
        const application = await prisma.jobApplication.findUnique({ where: { id } });
        if (!application) {
            return NextResponse.json({ error: "Application not found" }, { status: 404 });
        }

        const references = await prisma.referenceRequest.findMany({
            where: { applicationId: id },
            orderBy: { createdAt: "asc" },
        });

        const pdfDoc = await PDFDocument.create();
        const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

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

        // Heading in middle: RECRUITMENT APPLICATION PACK
        const packHeading = "RECRUITMENT APPLICATION PACK";
        const headingWidth = fontBold.widthOfTextAtSize(packHeading, 20);
        coverPage.drawText(packHeading, {
            x: (pageWidth - headingWidth) / 2,
            y: pageHeight / 2 + 10,
            size: 20,
            font: fontBold,
            color: rgb(0.08, 0.16, 0.3),
        });

        // Application ID
        const appIdText = `Application ID: ${application.id}`;
        const appIdWidth = fontBold.widthOfTextAtSize(appIdText, 9.5);
        coverPage.drawText(appIdText, {
            x: (pageWidth - appIdWidth) / 2,
            y: pageHeight / 2 - 15,
            size: 9.5,
            font: fontBold,
            color: rgb(0.2, 0.25, 0.35),
        });

        // Generated On
        const genText = `Generated: ${new Date().toLocaleString("en-GB")}`;
        const genWidth = fontRegular.widthOfTextAtSize(genText, 8.5);
        coverPage.drawText(genText, {
            x: (pageWidth - genWidth) / 2,
            y: pageHeight / 2 - 32,
            size: 8.5,
            font: fontRegular,
            color: rgb(0.4, 0.45, 0.5),
        });

        // Cover Page Footer - Clean 2-line layout without overlapping icons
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

            // Draw clean 3-column footer at the bottom (Left: Brand, Center: Contact/Web, Right: Page Num)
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

        // Initialize state with Page 2 (where summary content starts)
        let state: PdfLineState = {
            page: createPage(),
            y: pageHeight - margin,
        };

        function ensurePageSpace(lines = 1) {
            const footerReserve = 45;
            if (state.y - lines * lineHeight < margin + footerReserve) {
                state.page = createPage();
                state.y = pageHeight - margin;
            }
        }

        function drawHeading(text: string) {
            ensurePageSpace(3);
            state.y -= 8;
            state.page.drawText(text.toUpperCase(), {
                x: margin,
                y: state.y,
                size: 11,
                font: fontBold,
                color: rgb(0.08, 0.16, 0.3),
            });
            state.y -= 6;
            state.page.drawLine({
                start: { x: margin, y: state.y + 2 },
                end: { x: pageWidth - margin, y: state.y + 2 },
                thickness: 0.6,
                color: rgb(0.8, 0.82, 0.86),
            });
            state.y -= 8;
        }

        function drawWrappedText(text: string, bold = false) {
            const font = bold ? fontBold : fontRegular;
            const words = text.split(/\s+/).filter(Boolean);
            let current = "";

            for (const word of words) {
                const next = current ? `${current} ${word}` : word;
                const nextWidth = font.widthOfTextAtSize(next, bodySize);
                if (nextWidth <= contentWidth) {
                    current = next;
                    continue;
                }

                ensurePageSpace(1);
                state.page.drawText(current, {
                    x: margin,
                    y: state.y,
                    size: bodySize,
                    font,
                    color: rgb(0.12, 0.15, 0.2),
                });
                state.y -= lineHeight;
                current = word;
            }

            if (current) {
                ensurePageSpace(1);
                state.page.drawText(current, {
                    x: margin,
                    y: state.y,
                    size: bodySize,
                    font,
                    color: rgb(0.12, 0.15, 0.2),
                });
                state.y -= lineHeight;
            }
        }

        function drawList(title: string, items: string[]) {
            drawHeading(title);
            if (items.length === 0) {
                drawWrappedText("No records found.");
                state.y -= 4;
                return;
            }

            for (const item of items) {
                drawWrappedText(`- ${item}`);
            }
            state.y -= 4;
        }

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

                    if (rowHeight > 28) {
                        const words = (field.value || "").split(/\s+/);
                        let line = "";
                        let textY = currentY - 19;
                        for (const word of words) {
                            const next = line ? `${line} ${word}` : word;
                            if (fontRegular.widthOfTextAtSize(next, 8.5) > contentWidth - 16) {
                                state.page.drawText(line, {
                                    x: margin + 8,
                                    y: textY,
                                    size: 8.5,
                                    font: fontRegular,
                                    color: rgb(0.1, 0.12, 0.16),
                                });
                                line = word;
                                textY -= 11;
                            } else {
                                line = next;
                            }
                        }
                        if (line) {
                            state.page.drawText(line, {
                                x: margin + 8,
                                y: textY,
                                size: 8.5,
                                font: fontRegular,
                                color: rgb(0.1, 0.12, 0.16),
                            });
                        }
                    } else {
                        state.page.drawText(field.value || "-", {
                            x: margin + 8,
                            y: currentY - 20,
                            size: 8.5,
                            font: fontRegular,
                            color: rgb(0.1, 0.12, 0.16),
                        });
                    }
                } else {
                    state.page.drawLine({
                        start: { x: margin + contentWidth / 2, y: currentY },
                        end: { x: margin + contentWidth / 2, y: nextY },
                        thickness: 0.5,
                        color: rgb(0.8, 0.82, 0.86),
                    });

                    for (let c = 0; c < 2; c++) {
                        const field = r.cols[c];
                        if (field) {
                            const cellX = margin + c * (contentWidth / 2) + 8;
                            state.page.drawText(field.label.toUpperCase(), {
                                x: cellX,
                                y: currentY - 9,
                                size: 7,
                                font: fontBold,
                                color: rgb(0.45, 0.5, 0.58),
                            });
                            state.page.drawText(field.value || "-", {
                                x: cellX,
                                y: currentY - 20,
                                size: 8.5,
                                font: fontRegular,
                                color: rgb(0.1, 0.12, 0.16),
                            });
                        }
                    }
                }

                currentY = nextY;
            }

            state.y = currentY - 8;
        }

        // Draw Section 1: Applicant & Contact Details
        drawSectionGrid("1. Applicant & Contact Details", [
            { label: "Full Name", value: `${sanitizeForPdf(application.title, 64)} ${sanitizeForPdf(application.firstName, 128)} ${sanitizeForPdf(application.lastName, 128)}` },
            { label: "Role Applied For", value: sanitizeForPdf(application.role) },
            { label: "Current Status", value: sanitizeForPdf(application.status) },
            { label: "Applied On", value: new Date(application.createdAt).toLocaleString("en-GB") },
            { label: "Email Address", value: sanitizeForPdf(application.email) },
            { label: "Phone Number", value: sanitizeForPdf(application.phone) },
            { label: "Date of Birth", value: sanitizeForPdf(application.dateOfBirth) },
            { label: "Nationality", value: sanitizeForPdf(application.nationality) },
            { label: "Full Address", value: `${sanitizeForPdf(application.address)}, ${sanitizeForPdf(application.city)}, ${sanitizeForPdf(application.postcode)}`, fullWidth: true },
        ]);

        // Draw Section 2: Eligibility & Compliance
        drawSectionGrid("2. Eligibility & Compliance", [
            { label: "Right to Work in UK", value: application.rightToWork ? "Yes" : "No" },
            { label: "Right to Work Type", value: sanitizeForPdf(application.rightToWorkType) },
            { label: "Share Code", value: sanitizeForPdf(application.shareCode) },
            { label: "Visa Expiry Date", value: sanitizeForPdf(application.visaExpiryDate) },
            { label: "PVG Member", value: application.pvgMember ? "Yes" : "No" },
            { label: "PVG Number", value: sanitizeForPdf(application.pvgMembershipNumber) },
            { label: "SSSC Registered", value: application.ssscRegistered ? "Yes" : "No" },
            { label: "SSSC Number", value: sanitizeForPdf(application.ssscNumber) },
            { label: "NMC Registered", value: application.nmcRegistered ? "Yes" : "No" },
            { label: "NMC PIN", value: sanitizeForPdf(application.nmcPinNumber) },
        ]);

        // Draw Section 3: Experience & Availability
        drawSectionGrid("3. Experience & Availability", [
            { label: "Years of Experience", value: sanitizeForPdf(application.yearsExperience) },
            { label: "Preferred Weekly Hours", value: sanitizeForPdf(application.weeklyHours) },
            { label: "Earliest Start Date", value: sanitizeForPdf(application.earliestStartDate) },
            { label: "Driving License", value: application.hasDrivingLicense ? "Yes" : "No" },
            { label: "Owns Vehicle", value: application.hasOwnVehicle ? "Yes" : "No" },
            { label: "Available Days", value: parseJSON<string[]>(application.availableDays, []).join(", "), fullWidth: true },
            { label: "Available Shifts", value: parseJSON<string[]>(application.availableShifts, []).join(", "), fullWidth: true },
            { label: "Experience Details", value: sanitizeForPdf(application.experienceDetails), fullWidth: true },
        ]);

        // Draw Section 4: Health, Declarations & Notes
        drawSectionGrid("4. Health, Declarations & Notes", [
            { label: "Fit for Role", value: application.fitForRole ? "Yes" : "No" },
            { label: "Criminal Convictions", value: application.criminalConvictions ? "Yes" : "No" },
            { label: "GDPR Consent", value: application.gdprConsent ? "Yes" : "No" },
            { label: "Declaration Signed", value: application.declarationSigned ? "Yes" : "No" },
            { label: "Data Retention Consent", value: application.dataRetentionConsent ? "Yes" : "No" },
            { label: "Interview Date", value: application.interviewDate ? new Date(application.interviewDate).toLocaleString("en-GB") : "-" },
            { label: "Health Conditions Details", value: sanitizeForPdf(application.healthConditions), fullWidth: true },
            { label: "Conviction Details", value: sanitizeForPdf(application.convictionDetails), fullWidth: true },
            { label: "Interview Notes", value: sanitizeForPdf(application.interviewNotes), fullWidth: true },
            { label: "Admin Notes", value: sanitizeForPdf(application.adminNotes), fullWidth: true },
        ]);

        // Draw List Sections
        const refsSummary = references.map((ref) => {
            const completed = ref.completedAt ? `completed ${new Date(ref.completedAt).toLocaleDateString("en-GB")}` : ref.status;
            const refType = ref.isEmployer ? "Employer Reference" : "Character Reference";
            return `${sanitizeForPdf(ref.refereeName, 160)} (${refType} at ${sanitizeForPdf(ref.refereeOrg, 160)}) - ${sanitizeForPdf(completed, 120)}`;
        });
        drawList("References", refsSummary);

        drawList(
            "Qualifications",
            parseJSON<Array<{ name?: string; year?: string }>>(application.qualifications, []).map((q) =>
                q.year
                    ? `${sanitizeForPdf(q.name || "Qualification", 200)} (${sanitizeForPdf(q.year, 24)})`
                    : sanitizeForPdf(q.name || "Qualification", 200)
            )
        );

        drawList(
            "Employment History",
            parseJSON<Array<{ employer?: string; role?: string; startDate?: string; endDate?: string; reasonForLeaving?: string }>>(
                application.employmentHistory,
                []
            ).map((entry) => {
                const role = entry.role || "Role";
                const employer = entry.employer || "Employer";
                const period = [entry.startDate, entry.endDate || "Present"].filter(Boolean).join(" to ");
                const reason = entry.reasonForLeaving ? `, reason: ${entry.reasonForLeaving}` : "";
                return `${sanitizeForPdf(role, 180)} at ${sanitizeForPdf(employer, 180)}${period ? ` (${sanitizeForPdf(period, 80)})` : ""}${sanitizeForPdf(reason, 260)}`;
            })
        );

        const pdfBytes = await pdfDoc.save();
        const safeName = `${application.firstName}_${application.lastName}`.replace(/[^a-zA-Z0-9]/g, "_");
        const filename = `${safeName}_Application_Pack_${new Date().toISOString().slice(0, 10)}.pdf`;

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
        console.error("[download-pdf] Failed to generate application pack PDF:", message);
        return NextResponse.json({ error: "Failed to generate PDF." }, { status: 500 });
    }
}
