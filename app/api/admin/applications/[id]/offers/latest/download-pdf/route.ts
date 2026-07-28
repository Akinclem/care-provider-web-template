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

        const offer = await prisma.offer.findFirst({
            where: { applicationId: id },
            orderBy: { createdAt: "desc" }
        });
        if (!offer) {
            return NextResponse.json({ error: "No offers found for this application" }, { status: 404 });
        }

        let terms: any = {};
        if (typeof offer.termsSnapshot === "string") {
            try { terms = JSON.parse(offer.termsSnapshot); } catch {}
        } else if (offer.termsSnapshot) {
            terms = offer.termsSnapshot;
        }

        const pdfDoc = await PDFDocument.create();
        const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

        const pageWidth = 595.28;
        const pageHeight = 841.89;
        const margin = 45;
        const bodySize = 8.5;
        const lineHeight = 12.5;
        const contentWidth = pageWidth - margin * 2;

        // Load Company Logo
        let logoImage: any = null;
        try {
            const logoPath = path.join(process.cwd(), "public", "care_logo_transparent.png");
            const logoBytes = await fs.readFile(logoPath);
            logoImage = await pdfDoc.embedPng(logoBytes);
        } catch (e) {
            console.error("[download-pdf] Failed to load logo image:", e);
        }

        // Load CEO Signature
        let ceoSignatureImage: any = null;
        try {
            const sigPath = path.join(process.cwd(), "public", "manager_signature.png");
            const sigBytes = await fs.readFile(sigPath);
            ceoSignatureImage = await pdfDoc.embedPng(sigBytes);
        } catch (e) {
            console.error("[download-pdf] Failed to load CEO signature image:", e);
        }

        function createPage() {
            const page = pdfDoc.addPage([pageWidth, pageHeight]);

            // Draw enlarged background watermark in the middle
            if (logoImage) {
                const scaledWatermark = logoImage.scale(300 / logoImage.width);
                page.drawImage(logoImage, {
                    x: (pageWidth - scaledWatermark.width) / 2,
                    y: (pageHeight - scaledWatermark.height) / 2,
                    width: scaledWatermark.width,
                    height: scaledWatermark.height,
                    opacity: 0.035,
                });
            }

            // Draw Centered Corporate Footer without any text overlap
            const footerLineY = 36;
            page.drawLine({
                start: { x: margin, y: footerLineY },
                end: { x: pageWidth - margin, y: footerLineY },
                thickness: 0.4,
                color: rgb(0.85, 0.87, 0.9),
            });

            // Centered Company Name
            const footerTitle = SITE.name.toUpperCase();
            const footerTitleW = fontBold.widthOfTextAtSize(footerTitle, 7.5);
            page.drawText(footerTitle, {
                x: (pageWidth - footerTitleW) / 2,
                y: 24,
                size: 7.5,
                font: fontBold,
                color: rgb(0.08, 0.16, 0.3),
            });

            // Centered Contact Information Line
            const footerContactText = `Tel: ${SITE.phoneDisplay}  •  ${SITE.email}  •  www.carebusiness.com`;
            const contactTextW = fontRegular.widthOfTextAtSize(footerContactText, 6.8);
            page.drawText(footerContactText, {
                x: (pageWidth - contactTextW) / 2,
                y: 13,
                size: 6.8,
                font: fontRegular,
                color: rgb(0.45, 0.5, 0.58),
            });

            // Isolated Page Number on Bottom Right
            const pageCount = pdfDoc.getPageCount();
            const pageNumText = `Page ${pageCount}`;
            const pageNumW = fontRegular.widthOfTextAtSize(pageNumText, 7);
            page.drawText(pageNumText, {
                x: pageWidth - margin - pageNumW,
                y: 13,
                size: 7,
                font: fontRegular,
                color: rgb(0.45, 0.5, 0.58),
            });

            return page;
        }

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

        function drawWrappedText(text: string, fontType: 'regular' | 'bold' | 'italic' = 'regular', size = bodySize, color = rgb(0.12, 0.15, 0.2), align: 'left' | 'center' = 'left') {
            const font = fontType === 'bold' ? fontBold : fontType === 'italic' ? fontItalic : fontRegular;
            const paragraphs = text.split('\n');

            for (const paragraph of paragraphs) {
                if (!paragraph.trim()) {
                    ensurePageSpace(0.5);
                    state.y -= lineHeight * 0.5;
                    continue;
                }
                const words = paragraph.split(/\s+/).filter(Boolean);
                let current = "";

                for (const word of words) {
                    const next = current ? `${current} ${word}` : word;
                    const nextWidth = font.widthOfTextAtSize(next, size);
                    if (nextWidth <= contentWidth) {
                        current = next;
                        continue;
                    }

                    ensurePageSpace(1);
                    const lineW = font.widthOfTextAtSize(current, size);
                    const xPos = align === 'center' ? (pageWidth - lineW) / 2 : margin;
                    state.page.drawText(current, { x: xPos, y: state.y, size, font, color });
                    state.y -= lineHeight;
                    current = word;
                }

                if (current) {
                    ensurePageSpace(1);
                    const lineW = font.widthOfTextAtSize(current, size);
                    const xPos = align === 'center' ? (pageWidth - lineW) / 2 : margin;
                    state.page.drawText(current, { x: xPos, y: state.y, size, font, color });
                    state.y -= lineHeight;
                }
            }
        }

        function drawBulletPoint(label: string, value: string) {
            ensurePageSpace(1.1);
            state.page.drawText("•", { x: margin + 6, y: state.y, size: 9.5, font: fontBold, color: rgb(0.15, 0.35, 0.75) });
            state.page.drawText(`${label}: `, { x: margin + 18, y: state.y, size: bodySize, font: fontBold, color: rgb(0.12, 0.15, 0.2) });
            const labelW = fontBold.widthOfTextAtSize(`${label}: `, bodySize);
            
            const remainingW = contentWidth - 18 - labelW;
            const valStr = String(value || "-");
            const words = valStr.split(/\s+/);
            let line = "";
            let isFirst = true;

            for (const w of words) {
                const test = line ? `${line} ${w}` : w;
                const maxW = isFirst ? remainingW : contentWidth - 18;
                if (fontRegular.widthOfTextAtSize(test, bodySize) > maxW) {
                    const xPos = isFirst ? margin + 18 + labelW : margin + 18;
                    state.page.drawText(line, { x: xPos, y: state.y, size: bodySize, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });
                    state.y -= lineHeight;
                    line = w;
                    isFirst = false;
                } else {
                    line = test;
                }
            }
            if (line) {
                const xPos = isFirst ? margin + 18 + labelW : margin + 18;
                state.page.drawText(line, { x: xPos, y: state.y, size: bodySize, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });
                state.y -= lineHeight;
            }
        }

        function drawCorporateLetterhead() {
            if (logoImage) {
                const scaledLogo = logoImage.scale(135 / logoImage.width);
                state.page.drawImage(logoImage, {
                    x: (pageWidth - scaledLogo.width) / 2,
                    y: state.y - scaledLogo.height,
                    width: scaledLogo.width,
                    height: scaledLogo.height,
                });
                state.y -= (scaledLogo.height + 5);
            }

            drawWrappedText("Care Business Group LIMITED", 'bold', 11.5, rgb(0.08, 0.16, 0.3), 'center');
            state.y -= 1;
            drawWrappedText(`${SITE.address}`, 'regular', 8, rgb(0.4, 0.45, 0.5), 'center');
            state.y -= 1;
            drawWrappedText(`Company Reg No: ${SITE.companyNumber}  |  Tel: ${SITE.phoneDisplay}  |  Email: ${SITE.email}`, 'regular', 8, rgb(0.4, 0.45, 0.5), 'center');
            state.y -= 1;
            drawWrappedText(`www.carebusiness.com`, 'regular', 8, rgb(0.4, 0.45, 0.5), 'center');

            state.y -= 4;
            state.page.drawLine({
                start: { x: margin, y: state.y },
                end: { x: pageWidth - margin, y: state.y },
                thickness: 0.8,
                color: rgb(0.8, 0.83, 0.88),
            });
            state.y -= lineHeight * 0.8;
        }

        const candidateName = `${application.firstName} ${application.lastName}`;
        const issueDate = offer.issuedAt || offer.createdAt;

        // =========================================================
        // PAGE 1: CORPORATE LETTERHEAD, OFFER LETTER & CEO SIGNATURE
        // =========================================================

        drawCorporateLetterhead();

        // Metadata (No email in 'To' field)
        drawWrappedText("PRIVATE & CONFIDENTIAL", 'bold', 8, rgb(0.8, 0.15, 0.15));
        drawWrappedText(`Date: ${issueDate.toLocaleDateString("en-GB", { year: 'numeric', month: 'long', day: 'numeric' })}`, 'regular', 8.5, rgb(0.3, 0.35, 0.4));
        drawWrappedText(`To: ${candidateName}`, 'bold', 9, rgb(0.12, 0.15, 0.2));
        state.y -= 5;

        // Title
        const titleText = "CONDITIONAL OFFER OF EMPLOYMENT";
        const titleW = fontBold.widthOfTextAtSize(titleText, 11);
        state.page.drawText(titleText, {
            x: (pageWidth - titleW) / 2,
            y: state.y,
            size: 11,
            font: fontBold,
            color: rgb(0.08, 0.16, 0.3),
        });
        state.y -= lineHeight * 1.1;

        // Formal Opening
        drawWrappedText(`Dear ${application.firstName},`, 'bold', 9);
        state.y -= 2;
        drawWrappedText(`Following your application and successful interview performance, Care Business Group Limited is delighted to offer you employment for the position of ${terms.role || "Care Assistant"}. We were very impressed by your experience and believe you will be a valuable addition to our team.`, 'regular');
        state.y -= 6;

        // Dynamic Yellow Condition Box
        const condText = "This offer of employment is conditional and strictly subject to satisfactory completion of pre-employment security checks, including membership of the PVG (Protecting Vulnerable Groups) Scheme / Enhanced DBS (Disclosure and Barring Service) check, UK right-to-work verification, health assessment, and two satisfactory professional employment references.";
        const condWords = condText.split(" ");
        let condLines: string[] = [];
        let currL = "";
        for (const w of condWords) {
            const testL = currL ? `${currL} ${w}` : w;
            if (fontRegular.widthOfTextAtSize(testL, 7.5) > contentWidth - 20) {
                condLines.push(currL);
                currL = w;
            } else {
                currL = testL;
            }
        }
        if (currL) condLines.push(currL);

        const boxHeaderH = 14;
        const boxPaddingY = 8;
        const boxContentH = condLines.length * 9.5;
        const totalBoxH = boxHeaderH + boxContentH + boxPaddingY;

        state.page.drawRectangle({
            x: margin,
            y: state.y - totalBoxH,
            width: contentWidth,
            height: totalBoxH,
            borderWidth: 0.8,
            borderColor: rgb(0.85, 0.65, 0.2),
            color: rgb(0.99, 0.97, 0.92),
        });

        state.page.drawText("MANDATORY PRE-EMPLOYMENT SECURITY & COMPLIANCE CONDITION", {
            x: margin + 10,
            y: state.y - 12,
            size: 7.5,
            font: fontBold,
            color: rgb(0.55, 0.35, 0.05),
        });

        let lineY = state.y - 22;
        for (const line of condLines) {
            state.page.drawText(line, { x: margin + 10, y: lineY, size: 7.5, font: fontRegular, color: rgb(0.3, 0.2, 0.05) });
            lineY -= 9.5;
        }

        // REQUIRED PROPER SPACING AFTER YELLOW BOX BEFORE SUMMARY HEADING
        state.y -= (totalBoxH + 16);

        // Summary of Key Employment Terms
        drawWrappedText("SUMMARY OF KEY EMPLOYMENT TERMS", 'bold', 9.5, rgb(0.08, 0.16, 0.3));
        state.y -= 4;

        // Format Pay Rate cleanly with £
        const rawRate = terms.rate || "TBC";
        const rateFormatted = rawRate.replace(/\$/g, "£");
        const displayRate = rateFormatted.includes("£") ? rateFormatted : `£${rateFormatted}`;
        const finalRate = (displayRate.toLowerCase().includes("hour") || displayRate.toLowerCase().includes("hr") || displayRate.toLowerCase().includes("annum") || displayRate.toLowerCase().includes("yr"))
            ? displayRate
            : `${displayRate} per hour`;

        const contractTypeLabel = (terms.contractType || "PERMANENT")
            .replace(/_/g, " ")
            .toLowerCase()
            .split(" ")
            .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");

        drawBulletPoint("Position / Role", terms.role || "Care Assistant");
        drawBulletPoint("Rate of Pay", finalRate);
        drawBulletPoint("Contract Type", contractTypeLabel);

        // ONLY show Contract Duration for Fixed-Term/Temporary/Casual or if explicitly set
        const isContractType = terms.contractType === "FIXED_TERM" || terms.contractType === "TEMPORARY" || terms.contractType === "CASUAL";
        const hasExplicitDuration = terms.contractDuration && terms.contractDuration !== "Not Applicable" && terms.contractDuration !== "N/A";
        if (isContractType || hasExplicitDuration) {
            drawBulletPoint("Contract Duration", terms.contractDuration || "Fixed Term");
        }

        drawBulletPoint("Proposed Start Date", terms.startDate || "To be agreed");
        drawBulletPoint("Weekly Working Hours", terms.weeklyHours ? `${terms.weeklyHours} hours per week` : "As per shift rota");
        drawBulletPoint("Annual Leave Entitlement", terms.holidayEntitlement || "5.6 weeks per full holiday year");

        if (terms.accruedLeave) {
            drawBulletPoint("Accrued Leave Terms", terms.accruedLeave);
        }

        if (terms.additionalTerms) {
            drawBulletPoint("Additional Role Terms", terms.additionalTerms);
        }

        state.y -= 6;

        // Executive Sign-Off (Page 1)
        drawWrappedText("Yours sincerely,", 'regular', 8.5);
        state.y -= 2;

        if (ceoSignatureImage) {
            const sigWidth = 115;
            const sigHeight = (ceoSignatureImage.height / ceoSignatureImage.width) * sigWidth;
            state.page.drawImage(ceoSignatureImage, {
                x: margin,
                y: state.y - sigHeight,
                width: sigWidth,
                height: sigHeight,
            });
            state.y -= (sigHeight + 3);
        } else {
            state.y -= 22;
        }

        drawWrappedText("Manager Name Akinnubi", 'bold', 9.5, rgb(0.08, 0.16, 0.3));
        drawWrappedText("Chief Executive Officer (CEO)", 'italic', 8, rgb(0.3, 0.35, 0.4));
        drawWrappedText("Care Business Group Limited", 'regular', 8, rgb(0.4, 0.45, 0.5));


        // ===============================================================
        // PAGE 2: SEPARATE LETTERHEAD & CANDIDATE ACCEPTANCE DECLARATION
        // ===============================================================
        state.page = createPage();
        state.y = pageHeight - margin;

        // Draw Full Center-Aligned Corporate Letterhead on Page 2
        drawCorporateLetterhead();

        drawWrappedText("CANDIDATE FORMAL ACCEPTANCE DECLARATION", 'bold', 12, rgb(0.08, 0.16, 0.3));
        drawWrappedText("This document forms the official legal acceptance record of the conditional offer of employment.", 'italic', 8.5, rgb(0.4, 0.45, 0.5));
        state.y -= 12;

        const isAccepted = offer.status === "ACCEPTED" || terms.signatureName;
        const cardBoxHeight = isAccepted ? 160 : 130;

        state.page.drawRectangle({
            x: margin,
            y: state.y - cardBoxHeight,
            width: contentWidth,
            height: cardBoxHeight,
            borderWidth: 1.2,
            borderColor: isAccepted ? rgb(0.1, 0.45, 0.25) : rgb(0.2, 0.3, 0.5),
            color: isAccepted ? rgb(0.96, 0.99, 0.97) : rgb(0.97, 0.98, 1.0),
        });

        state.page.drawText("OFFICIAL CANDIDATE CONFIRMATION & LEGAL DECLARATION", {
            x: margin + 14,
            y: state.y - 18,
            size: 9.5,
            font: fontBold,
            color: isAccepted ? rgb(0.08, 0.4, 0.2) : rgb(0.08, 0.16, 0.3),
        });

        if (isAccepted) {
            const sigName = terms.signatureName || candidateName;
            const declText = `I, ${sigName}, hereby formally accept this Conditional Offer of Employment for the position of ${terms.role || "Care Assistant"} with Care Business Group Limited on the terms and conditions set out in this letter. I confirm that I agree to undertake all required pre-employment compliance checks, including PVG Scheme Membership / Enhanced DBS screening and UK Right to Work verification.`;

            const declWords = declText.split(" ");
            let declLines: string[] = [];
            let cL = "";
            for (const w of declWords) {
                const testL = cL ? `${cL} ${w}` : w;
                if (fontRegular.widthOfTextAtSize(testL, 9) > contentWidth - 28) {
                    declLines.push(cL);
                    cL = w;
                } else { cL = testL; }
            }
            if (cL) declLines.push(cL);

            let dY = state.y - 34;
            for (const line of declLines) {
                state.page.drawText(line, { x: margin + 14, y: dY, size: 9, font: fontRegular, color: rgb(0.1, 0.15, 0.2) });
                dY -= 12;
            }

            dY -= 6;
            state.page.drawLine({
                start: { x: margin + 14, y: dY },
                end: { x: pageWidth - margin - 14, y: dY },
                thickness: 0.5,
                color: rgb(0.8, 0.88, 0.82),
            });
            dY -= 14;

            const signedDateStr = terms.signedAt
                ? new Date(terms.signedAt).toLocaleString("en-GB", { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short' })
                : offer.respondedAt
                ? offer.respondedAt.toLocaleString("en-GB")
                : new Date().toLocaleString("en-GB");

            state.page.drawText(`Candidate Digital Signature: ${sigName}`, { x: margin + 14, y: dY, size: 10, font: fontBold, color: rgb(0.08, 0.45, 0.2) });
            dY -= 14;
            state.page.drawText(`Timestamp: ${signedDateStr}`, { x: margin + 14, y: dY, size: 8.5, font: fontItalic, color: rgb(0.3, 0.35, 0.4) });
            dY -= 12;
            state.page.drawText(`Verification & IP Audit: ${terms.signatureIp || "Verified Secure Session Portal"}`, { x: margin + 14, y: dY, size: 8.5, font: fontItalic, color: rgb(0.3, 0.35, 0.4) });

            state.y -= (cardBoxHeight + 20);

            // Candidate Notes if provided
            if (terms.candidateNotes) {
                drawWrappedText("CANDIDATE NOTES & COMMENTS:", 'bold', 9.5, rgb(0.08, 0.16, 0.3));
                state.y -= 4;
                drawWrappedText(`"${terms.candidateNotes}"`, 'italic', 9, rgb(0.2, 0.25, 0.35));
            }
        } else if (offer.status === "DECLINED") {
            state.page.drawText(`This offer of employment was formally DECLINED by ${candidateName} on ${offer.respondedAt ? offer.respondedAt.toLocaleString("en-GB") : issueDate.toLocaleDateString("en-GB")}.`, {
                x: margin + 14,
                y: state.y - 45,
                size: 9.5,
                font: fontBold,
                color: rgb(0.8, 0.2, 0.2),
            });
            state.y -= (cardBoxHeight + 20);
        } else {
            state.page.drawText(`I, ___________________________________, hereby formally accept this Conditional Offer of Employment on the terms set out above.`, {
                x: margin + 14,
                y: state.y - 45,
                size: 9,
                font: fontRegular,
                color: rgb(0.2, 0.25, 0.35),
            });
            state.page.drawText(`Candidate Signature: ___________________________    Date: _______________________`, {
                x: margin + 14,
                y: state.y - 80,
                size: 9,
                font: fontBold,
                color: rgb(0.12, 0.15, 0.2),
            });
            state.y -= (cardBoxHeight + 20);
        }

        const pdfBytes = await pdfDoc.save();
        const safeName = candidateName.replace(/[^a-zA-Z0-9]/g, "_");
        const filename = `${safeName}_Formal_Offer_Letter.pdf`;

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
        console.error("[download-pdf] Failed to generate offer letter PDF:", message);
        return NextResponse.json({ error: "Failed to generate PDF." }, { status: 500 });
    }
}
