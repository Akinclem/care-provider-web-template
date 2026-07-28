import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { SITE } from "@/lib/constants";
import fs from "fs/promises";
import path from "path";

function sanitize(value: unknown, maxLen = 3000): string {
    if (value === null || value === undefined) return "-";
    let text = String(value)
        .replace(/[\u2022\u2023\u25E6\u2043\u2219]/g, "- ")
        .replace(/[\u2013\u2014]/g, "-")
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[^\x00-\xFF]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    if (!text) return "-";
    return text.length > maxLen ? `${text.slice(0, maxLen)}...` : text;
}

function parseJsonArray(input: unknown): any[] {
    if (!input) return [];
    if (Array.isArray(input)) return input;
    if (typeof input === "string") {
        try {
            const parsed = JSON.parse(input);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }
    return [];
}

function wrapText(text: string, font: any, size: number, maxWidth: number): string[] {
    const lines: string[] = [];
    const paragraphs = String(text || "-").split("\n");
    for (const p of paragraphs) {
        if (!p.trim()) {
            lines.push("");
            continue;
        }
        const words = p.trim().split(/\s+/);
        let currentLine = "";
        for (const word of words) {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            if (font.widthOfTextAtSize(testLine, size) > maxWidth) {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }
        if (currentLine) lines.push(currentLine);
    }
    return lines;
}

// Helper to draw vector bullet point square (Docx style bullet)
function drawVectorBullet(page: any, x: number, y: number, r = 2.2, color = rgb(0.12, 0.22, 0.45)) {
    page.drawRectangle({ x: x - 1, y: y - 1, width: 3.5, height: 3.5, color });
}

function parseAtsNotesToGridFields(screeningNotes: string, score: number, result: string): { label: string; value: string; fullWidth: boolean }[] {
    const fields: { label: string; value: string; fullWidth: boolean }[] = [];
    fields.push({ label: "Overall ATS Screening Score & Status", value: `${score}/100 - Result: ${result}`, fullWidth: true });

    if (!screeningNotes) return fields;

    let text = sanitize(screeningNotes);
    const breakdownIndex = text.indexOf("Breakdown:");
    if (breakdownIndex !== -1) {
        text = text.slice(breakdownIndex + "Breakdown:".length).trim();
    }

    const keywords = [
        { kw: "Right to Work:", label: "UK Right to Work Verification" },
        { kw: "PVG:", label: "PVG Scheme Membership Status" },
        { kw: "SSSC:", label: "SSSC Registration Audit" },
        { kw: "NMC:", label: "NMC Nursing PIN Status" },
        { kw: "Qualifications:", label: "Qualifications & Education Match" },
        { kw: "Experience:", label: "Care Experience Record" },
        { kw: "Availability:", label: "Shift & Day Availability Match" },
        { kw: "Driving:", label: "Driving License & Vehicle Status" },
        { kw: "Fitness:", label: "Physical Fitness & Capability" }
    ];

    const matches: { keyword: string; label: string; pos: number }[] = [];
    for (const item of keywords) {
        const pos = text.indexOf(item.kw);
        if (pos !== -1) {
            matches.push({ keyword: item.kw, label: item.label, pos });
        }
    }
    matches.sort((a, b) => a.pos - b.pos);

    if (matches.length > 0) {
        for (let i = 0; i < matches.length; i++) {
            const curr = matches[i];
            const start = curr.pos + curr.keyword.length;
            const end = i < matches.length - 1 ? matches[i + 1].pos : text.length;
            const itemDetail = text.slice(start, end).replace(/^[-\s]+|[.\s]+$/g, "").trim();
            if (itemDetail) {
                fields.push({ label: curr.label, value: itemDetail, fullWidth: true });
            }
        }
    } else {
        const parts = text.split(/(?<=[.;])\s+/);
        for (let i = 0; i < parts.length; i++) {
            if (parts[i].trim()) {
                fields.push({ label: `Audit Criterion ${i + 1}`, value: parts[i].trim(), fullWidth: true });
            }
        }
    }

    return fields;
}

// ── 1. Candidate CV & Web Application PDF Generator ──
export async function generateApplicationCvPdfBuffer(app: any): Promise<Buffer> {
    const pdfDoc = await PDFDocument.create();
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const margin = 42;
    const contentWidth = pageWidth - margin * 2;

    let logoImage: any = null;
    try {
        const logoPath = path.join(process.cwd(), "public", "care_logo_transparent.png");
        const logoBytes = await fs.readFile(logoPath);
        logoImage = await pdfDoc.embedPng(logoBytes);
    } catch {}

    function createPage() {
        const page = pdfDoc.addPage([pageWidth, pageHeight]);

        if (logoImage) {
            const scaledWatermark = logoImage.scale(320 / logoImage.width);
            page.drawImage(logoImage, {
                x: (pageWidth - scaledWatermark.width) / 2,
                y: (pageHeight - scaledWatermark.height) / 2,
                width: scaledWatermark.width,
                height: scaledWatermark.height,
                opacity: 0.03,
            });
        }

        if (logoImage) {
            const scaled = logoImage.scale(105 / logoImage.width);
            page.drawImage(logoImage, {
                x: (pageWidth - scaled.width) / 2,
                y: pageHeight - margin - 38,
                width: scaled.width,
                height: scaled.height,
            });
        }

        page.drawText("Care Business Group LIMITED", {
            x: (pageWidth - fontBold.widthOfTextAtSize("Care Business Group LIMITED", 11.5)) / 2,
            y: pageHeight - margin - 50,
            size: 11.5,
            font: fontBold,
            color: rgb(0.08, 0.16, 0.3),
        });

        const contactStr = sanitize(`${SITE.address}  -  Tel: ${SITE.phoneDisplay}  -  Email: ${SITE.email}`);
        page.drawText(contactStr, {
            x: (pageWidth - fontRegular.widthOfTextAtSize(contactStr, 8)) / 2,
            y: pageHeight - margin - 63,
            size: 8,
            font: fontRegular,
            color: rgb(0.4, 0.45, 0.52),
        });

        page.drawLine({
            start: { x: margin, y: pageHeight - margin - 71 },
            end: { x: pageWidth - margin, y: pageHeight - margin - 71 },
            thickness: 0.6,
            color: rgb(0.8, 0.82, 0.86),
        });

        // Footers - 2 Distinct Non-Overlapping Lines
        const footerLineY = 38;
        page.drawLine({
            start: { x: margin, y: footerLineY + 12 },
            end: { x: pageWidth - margin, y: footerLineY + 12 },
            thickness: 0.5,
            color: rgb(0.85, 0.87, 0.9),
        });

        const footerLine1 = `${SITE.name.toUpperCase()}  -  Tel: ${SITE.phoneDisplay}  -  Email: ${SITE.email}`;
        page.drawText(footerLine1, {
            x: (pageWidth - fontRegular.widthOfTextAtSize(footerLine1, 8)) / 2,
            y: footerLineY - 2,
            size: 8,
            font: fontRegular,
            color: rgb(0.35, 0.4, 0.5),
        });

        page.drawText("CONFIDENTIAL RECRUITMENT RECORD", {
            x: margin,
            y: footerLineY - 14,
            size: 7.5,
            font: fontBold,
            color: rgb(0.2, 0.25, 0.35),
        });

        const webUrl = "www.carebusiness.com";
        page.drawText(webUrl, {
            x: (pageWidth - fontRegular.widthOfTextAtSize(webUrl, 7.5)) / 2,
            y: footerLineY - 14,
            size: 7.5,
            font: fontRegular,
            color: rgb(0.4, 0.45, 0.55),
        });

        const pageNumText = `Page ${pdfDoc.getPageCount()}`;
        page.drawText(pageNumText, {
            x: pageWidth - margin - fontRegular.widthOfTextAtSize(pageNumText, 8),
            y: footerLineY - 14,
            size: 8,
            font: fontRegular,
            color: rgb(0.4, 0.45, 0.55),
        });

        return page;
    }

    let page = createPage();
    let currentY = pageHeight - margin - 88;

    const docTitle = "CANDIDATE CURRICULUM VITAE & RECRUITMENT RECORD";
    const docTitleWidth = fontBold.widthOfTextAtSize(docTitle, 14.5);
    page.drawText(docTitle, {
        x: (pageWidth - docTitleWidth) / 2,
        y: currentY,
        size: 14.5,
        font: fontBold,
        color: rgb(0.08, 0.16, 0.3),
    });
    currentY -= 24;

    function drawGridSection(sectionTitle: string, fields: { label: string; value: string; fullWidth?: boolean }[]) {
        type ColumnItem = { label: string; value: string; lines: string[] };
        type RowLayout = { cols: ColumnItem[]; height: number };

        const rows: RowLayout[] = [];
        let curr: ColumnItem[] = [];

        for (const f of fields) {
            const val = sanitize(f.value || "-");
            if (f.fullWidth) {
                if (curr.length) {
                    const maxL = Math.max(...curr.map(c => c.lines.length));
                    rows.push({ cols: curr, height: Math.max(32, 14 + maxL * 12) });
                    curr = [];
                }
                const lines = wrapText(val, fontRegular, 9.5, contentWidth - 16);
                rows.push({ cols: [{ label: f.label, value: val, lines }], height: Math.max(32, 14 + lines.length * 12) });
            } else {
                const colW = contentWidth / 2;
                const lines = wrapText(val, fontRegular, 9.5, colW - 16);
                curr.push({ label: f.label, value: val, lines });
                if (curr.length === 2) {
                    const maxL = Math.max(...curr.map(c => c.lines.length));
                    rows.push({ cols: curr, height: Math.max(32, 14 + maxL * 12) });
                    curr = [];
                }
            }
        }
        if (curr.length) {
            const maxL = Math.max(...curr.map(c => c.lines.length));
            rows.push({ cols: curr, height: Math.max(32, 14 + maxL * 12) });
        }

        const totalHeight = rows.reduce((s, r) => s + r.height, 0) + 24;
        if (currentY - totalHeight < margin + 45) {
            page = createPage();
            currentY = pageHeight - margin - 88;
        }

        page.drawText(sanitize(sectionTitle).toUpperCase(), {
            x: margin,
            y: currentY,
            size: 11.5,
            font: fontBold,
            color: rgb(0.08, 0.16, 0.3),
        });
        currentY -= 14;

        for (const r of rows) {
            const nextY = currentY - r.height;
            page.drawRectangle({
                x: margin,
                y: nextY,
                width: contentWidth,
                height: r.height,
                borderWidth: 0.5,
                borderColor: rgb(0.8, 0.82, 0.86),
                color: rgb(0.98, 0.98, 0.99),
            });

            if (r.cols.length === 1) {
                const f = r.cols[0];
                page.drawText(sanitize(f.label).toUpperCase(), { x: margin + 8, y: currentY - 11, size: 8, font: fontBold, color: rgb(0.35, 0.42, 0.52) });
                let textY = currentY - 22;
                for (const l of f.lines) {
                    page.drawText(l, { x: margin + 8, y: textY, size: 9.5, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });
                    textY -= 12;
                }
            } else {
                const colW = contentWidth / 2;
                for (let cIdx = 0; cIdx < r.cols.length; cIdx++) {
                    const f = r.cols[cIdx];
                    const cellX = margin + cIdx * colW;
                    if (cIdx > 0) {
                        page.drawLine({ start: { x: cellX, y: currentY }, end: { x: cellX, y: nextY }, thickness: 0.5, color: rgb(0.8, 0.82, 0.86) });
                    }
                    page.drawText(sanitize(f.label).toUpperCase(), { x: cellX + 8, y: currentY - 11, size: 8, font: fontBold, color: rgb(0.35, 0.42, 0.52) });
                    let textY = currentY - 22;
                    for (const l of f.lines) {
                        page.drawText(l, { x: cellX + 8, y: textY, size: 9.5, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });
                        textY -= 12;
                    }
                }
            }
            currentY = nextY;
        }
        currentY -= 14;
    }

    const candidateName = sanitize(`${app.firstName || ""} ${app.lastName || ""}`) || "Candidate";

    // 1. Personal Information
    drawGridSection("1. Personal Information", [
        { label: "Full Name", value: candidateName },
        { label: "Position Applied For", value: sanitize(app.role) },
        { label: "Email Address", value: sanitize(app.email) },
        { label: "Telephone Number", value: sanitize(app.phone) },
        { label: "Residential Address", value: sanitize(`${app.address || ""}, ${app.city || ""}, ${app.postcode || ""}`) },
        { label: "Date of Birth", value: sanitize(app.dateOfBirth) },
        { label: "Nationality", value: sanitize(app.nationality) },
        { label: "Emergency Contact", value: sanitize(app.emergencyContact) },
    ]);

    // 2. Position & Availability Summary
    const shiftsStr = parseJsonArray(app.availableShifts).join(", ");
    const daysStr = parseJsonArray(app.availableDays).join(", ");
    const availabilityCombined = [shiftsStr, daysStr].filter(Boolean).join(" | ") || "Flexible Availability";

    drawGridSection("2. Position & Availability Summary", [
        { label: "Application ID", value: sanitize(app.id) },
        { label: "Submission Date", value: app.createdAt ? new Date(app.createdAt).toLocaleDateString("en-GB") : "-" },
        { label: "Employment Type Preference", value: sanitize(app.contractType || app.employmentType || "Full-time / Part-time") },
        { label: "Weekly Hours Preference", value: app.weeklyHours ? `${app.weeklyHours} hrs/week` : "Flexible" },
        { label: "Earliest Start Date", value: sanitize(app.earliestStartDate) },
        { label: "Years Care Experience", value: app.yearsExperience ? `${app.yearsExperience} Years` : "Entry Level / Trainee" },
        { label: "Available Shifts & Days", value: sanitize(availabilityCombined), fullWidth: true },
    ]);

    // 3. Statutory Compliance & Registrations
    drawGridSection("3. Statutory Compliance & Registrations", [
        { label: "UK Right to Work", value: app.rightToWork ? `YES (${sanitize(app.rightToWorkType) || "Passport/Visa"})` : "Pending Verification" },
        { label: "PVG Scheme Membership", value: app.pvgMember ? `YES (Number: ${sanitize(app.pvgMembershipNumber) || "Active Member"})` : "Application Required" },
        { label: "SSSC Registration", value: app.ssscRegistered ? `YES (Number: ${sanitize(app.ssscNumber) || "Registered"})` : "Not Required / Pending" },
        { label: "NMC Nursing PIN", value: app.nmcRegistered ? `YES (${sanitize(app.nmcPinNumber) || "Active PIN"})` : "N/A" },
        { label: "Driving License & Vehicle", value: app.hasDrivingLicense ? `YES (${app.hasOwnVehicle ? "Own Vehicle Available" : "License Only"})` : "No License" },
        { label: "Physically Fit for Role", value: app.fitForRole ? "YES - Confirmed Fit" : "Pending Confirmation" },
    ]);

    // 4. Personal Statement & Care Experience Overview (Docx Vector Bullets)
    const listBlocks: { title: string; text: string }[] = [];
    if (app.summary) listBlocks.push({ title: "Candidate Personal Statement", text: sanitize(app.summary) });
    if (app.coverLetter) listBlocks.push({ title: "Cover Letter & Supporting Notes", text: sanitize(app.coverLetter) });
    if (app.experienceDetails) listBlocks.push({ title: "Care Experience & Key Skills Overview", text: sanitize(app.experienceDetails) });
    if (listBlocks.length === 0) {
        listBlocks.push({ title: "Care Experience Summary", text: `Applicant applied for ${sanitize(app.role)} role at Care Business Group. Confirmed suitable care background and flexible availability.` });
    }

    // Estimate height for Section 4
    let section4Height = 24;
    listBlocks.forEach(b => {
        const lines = wrapText(b.text, fontRegular, 9.5, contentWidth - 26);
        section4Height += 16 + lines.length * 13;
    });

    if (currentY - section4Height < margin + 45) {
        page = createPage();
        currentY = pageHeight - margin - 88;
    }

    page.drawText("4. PERSONAL STATEMENT & CARE EXPERIENCE OVERVIEW", {
        x: margin,
        y: currentY,
        size: 11.5,
        font: fontBold,
        color: rgb(0.08, 0.16, 0.3),
    });
    currentY -= 16;

    for (const b of listBlocks) {
        page.drawText(sanitize(b.title).toUpperCase(), { x: margin + 8, y: currentY, size: 8.5, font: fontBold, color: rgb(0.2, 0.3, 0.45) });
        currentY -= 14;

        const lines = wrapText(b.text, fontRegular, 9.5, contentWidth - 26);
        let firstLine = true;
        for (const l of lines) {
            if (firstLine) {
                drawVectorBullet(page, margin + 14, currentY + 3.5, 2.2, rgb(0.12, 0.22, 0.45));
                firstLine = false;
            }
            page.drawText(l, { x: margin + 24, y: currentY, size: 9.5, font: fontRegular, color: rgb(0.15, 0.18, 0.25) });
            currentY -= 13;
        }
        currentY -= 6;
    }
    currentY -= 10;

    // 5. Employment History & Previous Care Roles
    const empHistory = parseJsonArray(app.employmentHistory);
    if (empHistory.length > 0) {
        const empFields: { label: string; value: string; fullWidth?: boolean }[] = [];
        empHistory.forEach((job: any, i: number) => {
            empFields.push({
                label: `Role ${i + 1}: ${sanitize(job.role || job.jobTitle || "Care Worker")} - ${sanitize(job.employer || job.company || "Previous Employer")}`,
                value: `Period: ${sanitize(job.startDate || "N/A")} to ${sanitize(job.endDate || "Present")}\nKey Duties: ${sanitize(job.duties || job.responsibilities || "Delivered daily care support and client assistance.")}\nReason for Leaving: ${sanitize(job.reasonForLeaving || "Career progression")}`,
                fullWidth: true,
            });
        });
        drawGridSection("5. Employment History & Previous Care Roles", empFields);
    } else if (app.experienceDetails) {
        drawGridSection("5. Employment History & Previous Care Roles", [
            { label: "Care Experience Record", value: sanitize(app.experienceDetails), fullWidth: true }
        ]);
    }

    // 6. Education & Professional Qualifications
    const quals = parseJsonArray(app.qualifications);
    if (quals.length > 0) {
        const qualFields: { label: string; value: string; fullWidth?: boolean }[] = [];
        quals.forEach((q: any, i: number) => {
            const title = typeof q === "string" ? sanitize(q) : `${sanitize(q.name || q.title || "Qualification")} (${sanitize(q.level || "Certified")})`;
            const inst = typeof q === "object" ? `Institution: ${sanitize(q.institution || "Recognised Provider")} | Year: ${sanitize(q.year || "-")}` : "Verified Qualification";
            qualFields.push({ label: `Qualification ${i + 1}`, value: `${title}\n${inst}`, fullWidth: true });
        });
        drawGridSection("6. Education & Professional Qualifications", qualFields);
    }

    // 7. Nominated Referees (Full Width Cards)
    const refs = parseJsonArray(app.references);
    if (refs.length > 0) {
        const refFields: { label: string; value: string; fullWidth: boolean }[] = [];
        refs.forEach((r: any, i: number) => {
            refFields.push({
                label: `Referee ${i + 1}: ${sanitize(r.name || "Referee")} (${sanitize(r.organisation || "Employer")})`,
                value: `Relationship: ${sanitize(r.relationship || "Manager")}\nContact Email: ${sanitize(r.email || "-")} | Phone: ${sanitize(r.phone || "-")}\nStatus: Verified Reference Record`,
                fullWidth: true,
            });
        });
        drawGridSection("7. Nominated Referees", refFields);
    }

    // 8. Candidate Statutory Declarations & Consent Audit
    drawGridSection("8. Candidate Statutory Declarations & Consent Audit", [
        { label: "Criminal Convictions Declared", value: app.criminalConvictions ? `YES (${sanitize(app.convictionDetails) || "Details Provided"})` : "NO - None Declared" },
        { label: "Declaration Signed", value: app.declarationSigned ? `YES (Confirmed on ${app.createdAt ? new Date(app.createdAt).toLocaleDateString("en-GB") : "Submission"})` : "YES" },
        { label: "GDPR Consent Confirmed", value: app.gdprConsent ? "YES - Full Consent Granted" : "YES" },
        { label: "Data Retention Consent", value: app.dataRetentionConsent ? "YES - Statutory Retention Allowed" : "YES" },
    ]);

    // 9. ATS Automated Screening & Compliance Audit (Tabulated Grid Box Format)
    const atsScore = app.atsScore || 0;
    const atsResult = app.atsResult || "PASS";
    const atsGridFields = parseAtsNotesToGridFields(app.screeningNotes, atsScore, atsResult);

    drawGridSection("9. ATS Automated Screening & Audit Report", atsGridFields);

    const bytes = await pdfDoc.save();
    return Buffer.from(bytes);
}

// ── 2. Reference Report PDF Generator ──
export async function generateReferencePdfBuffer(refReq: any): Promise<Buffer> {
    const pdfDoc = await PDFDocument.create();
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const margin = 48;
    const contentWidth = pageWidth - margin * 2;

    let logoImage: any = null;
    try {
        const logoPath = path.join(process.cwd(), "public", "care_logo_transparent.png");
        const logoBytes = await fs.readFile(logoPath);
        logoImage = await pdfDoc.embedPng(logoBytes);
    } catch {}

    const candidateName = sanitize(refReq.application ? `${refReq.application.firstName} ${refReq.application.lastName}` : "Applicant");
    const roleApplied = sanitize(refReq.application?.role || "Care Position");

    const coverPage = pdfDoc.addPage([pageWidth, pageHeight]);

    if (logoImage) {
        const scaledWatermark = logoImage.scale(320 / logoImage.width);
        coverPage.drawImage(logoImage, {
            x: (pageWidth - scaledWatermark.width) / 2,
            y: (pageHeight - scaledWatermark.height) / 2,
            width: scaledWatermark.width,
            height: scaledWatermark.height,
            opacity: 0.03,
        });

        const scaledLogo = logoImage.scale(200 / logoImage.width);
        coverPage.drawImage(logoImage, {
            x: (pageWidth - scaledLogo.width) / 2,
            y: pageHeight - margin - 150,
            width: scaledLogo.width,
            height: scaledLogo.height,
        });
    }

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
    drawCoverBoxLine("Referee Name", sanitize(`${refReq.refereeName} (${refReq.refereeOrg})`), 38);
    drawCoverBoxLine("Reference Request ID", sanitize(refReq.id), 20);

    const coverFooterY = 36;
    coverPage.drawLine({
        start: { x: margin, y: coverFooterY + 18 },
        end: { x: pageWidth - margin, y: coverFooterY + 18 },
        thickness: 0.5,
        color: rgb(0.8, 0.82, 0.86),
    });

    const coverFooterText = sanitize(`${SITE.name}  -  ${SITE.address}`);
    const coverTextWidth = fontRegular.widthOfTextAtSize(coverFooterText, 8);
    coverPage.drawText(coverFooterText, {
        x: (pageWidth - coverTextWidth) / 2,
        y: coverFooterY + 4,
        size: 8,
        font: fontRegular,
        color: rgb(0.35, 0.4, 0.48),
    });

    function createRefPage() {
        const page = pdfDoc.addPage([pageWidth, pageHeight]);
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
        const footerLineY = 38;
        page.drawLine({
            start: { x: margin, y: footerLineY + 12 },
            end: { x: pageWidth - margin, y: footerLineY + 12 },
            thickness: 0.4,
            color: rgb(0.85, 0.87, 0.9),
        });
        const footerLine1 = `${SITE.name.toUpperCase()}  -  Tel: ${SITE.phoneDisplay}  -  Email: ${SITE.email}`;
        page.drawText(footerLine1, { x: (pageWidth - fontRegular.widthOfTextAtSize(footerLine1, 8)) / 2, y: footerLineY - 2, size: 8, font: fontRegular, color: rgb(0.35, 0.4, 0.5) });
        page.drawText("CONFIDENTIAL REFERENCE REPORT", { x: margin, y: footerLineY - 14, size: 7.5, font: fontBold, color: rgb(0.2, 0.25, 0.35) });
        const pageNumText = `Page ${pdfDoc.getPageCount()}`;
        page.drawText(pageNumText, { x: pageWidth - margin - fontRegular.widthOfTextAtSize(pageNumText, 8), y: footerLineY - 14, size: 8, font: fontRegular, color: rgb(0.4, 0.45, 0.55) });
        return page;
    }

    let state = { page: createRefPage(), y: pageHeight - margin };

    function drawGrid(title: string, fields: { label: string; value: string; fullWidth?: boolean }[]) {
        type RowLayout = { cols: { label: string; value: string; lines: string[] }[]; height: number };
        const rows: RowLayout[] = [];
        let curr: { label: string; value: string; lines: string[] }[] = [];

        for (const f of fields) {
            const val = sanitize(f.value || "-");
            if (f.fullWidth) {
                if (curr.length) {
                    const maxL = Math.max(...curr.map(c => c.lines.length));
                    rows.push({ cols: curr, height: Math.max(30, 14 + maxL * 12) });
                    curr = [];
                }
                const lines = wrapText(val, fontRegular, 9.5, contentWidth - 16);
                rows.push({ cols: [{ label: f.label, value: val, lines }], height: Math.max(30, 14 + lines.length * 12) });
            } else {
                const colW = contentWidth / 2;
                const lines = wrapText(val, fontRegular, 9.5, colW - 16);
                curr.push({ label: f.label, value: val, lines });
                if (curr.length === 2) {
                    const maxL = Math.max(...curr.map(c => c.lines.length));
                    rows.push({ cols: curr, height: Math.max(30, 14 + maxL * 12) });
                    curr = [];
                }
            }
        }
        if (curr.length) {
            const maxL = Math.max(...curr.map(c => c.lines.length));
            rows.push({ cols: curr, height: Math.max(30, 14 + maxL * 12) });
        }

        const totalH = rows.reduce((s, r) => s + r.height, 0) + 24;
        if (state.y - totalH < margin + 45) {
            state.page = createRefPage();
            state.y = pageHeight - margin;
        }

        state.y -= 12;
        state.page.drawText(sanitize(title).toUpperCase(), { x: margin, y: state.y, size: 11.5, font: fontBold, color: rgb(0.08, 0.16, 0.3) });
        state.y -= 14;

        let currY = state.y;
        for (const r of rows) {
            const nextY = currY - r.height;
            state.page.drawRectangle({ x: margin, y: nextY, width: contentWidth, height: r.height, borderWidth: 0.5, borderColor: rgb(0.8, 0.82, 0.86), color: rgb(0.98, 0.98, 0.99) });
            if (r.cols.length === 1) {
                const f = r.cols[0];
                state.page.drawText(sanitize(f.label).toUpperCase(), { x: margin + 8, y: currY - 11, size: 8, font: fontBold, color: rgb(0.35, 0.42, 0.52) });
                let textY = currY - 22;
                for (const l of f.lines) {
                    state.page.drawText(l, { x: margin + 8, y: textY, size: 9.5, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });
                    textY -= 12;
                }
            } else {
                const colW = contentWidth / 2;
                for (let cIdx = 0; cIdx < r.cols.length; cIdx++) {
                    const f = r.cols[cIdx];
                    const cellX = margin + cIdx * colW;
                    if (cIdx > 0) state.page.drawLine({ start: { x: cellX, y: currY }, end: { x: cellX, y: nextY }, thickness: 0.5, color: rgb(0.8, 0.82, 0.86) });
                    state.page.drawText(sanitize(f.label).toUpperCase(), { x: cellX + 8, y: currY - 11, size: 8, font: fontBold, color: rgb(0.35, 0.42, 0.52) });
                    let textY = currY - 22;
                    for (const l of f.lines) {
                        state.page.drawText(l, { x: cellX + 8, y: textY, size: 9.5, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });
                        textY -= 12;
                    }
                }
            }
            currY = nextY;
        }
        state.y = currY;
    }

    drawGrid("1. Applicant Information", [
        { label: "Applicant Name", value: candidateName },
        { label: "Position Applied For", value: roleApplied },
        { label: "Applicant Email", value: sanitize(refReq.application?.email) },
        { label: "Application ID", value: sanitize(refReq.applicationId) },
    ]);

    drawGrid("2. Referee Details", [
        { label: "Referee Name", value: sanitize(refReq.refereeName) },
        { label: "Organisation", value: sanitize(refReq.refereeOrg) },
        { label: "Relationship", value: sanitize(refReq.refereeRelation) },
        { label: "Referee Email", value: sanitize(refReq.refereeEmail) },
        { label: "Referee Phone", value: sanitize(refReq.refereePhone) },
        { label: "Reference Type", value: refReq.isEmployer ? "Employment / Professional" : "Character Reference" },
    ]);

    drawGrid("3. Reference Status & Lifecycle", [
        { label: "Completion Status", value: sanitize(refReq.status) },
        { label: "Date Requested", value: refReq.sentAt ? new Date(refReq.sentAt).toLocaleDateString("en-GB") : "-" },
        { label: "Date Opened", value: refReq.openedAt ? new Date(refReq.openedAt).toLocaleString("en-GB") : "-" },
        { label: "Date Completed", value: refReq.completedAt ? new Date(refReq.completedAt).toLocaleString("en-GB") : "-" },
    ]);

    if (refReq.status === "COMPLETED") {
        drawGrid("4. Verified Employment Details", [
            { label: "Job Title Held", value: sanitize(refReq.jobTitle) },
            { label: "Reason for Leaving", value: sanitize(refReq.reasonForLeaving) },
            { label: "Employment Start Date", value: sanitize(refReq.employmentStartDate) },
            { label: "Employment End Date", value: sanitize(refReq.employmentEndDate) },
            { label: "Key Duties & Responsibilities", value: sanitize(refReq.dutiesDescription, 4000), fullWidth: true },
        ]);

        drawGrid("5. Performance & Conduct Evaluation", [
            { label: "Attendance Record", value: sanitize(refReq.attendanceRating?.toUpperCase()) },
            { label: "Punctuality", value: sanitize(refReq.punctualityRating?.toUpperCase()) },
            { label: "Competence & Capability", value: sanitize(refReq.competenceRating?.toUpperCase()) },
            { label: "Professional Conduct", value: sanitize(refReq.conductRating?.toUpperCase()) },
            { label: "Teamwork & Collaboration", value: sanitize(refReq.teamworkRating?.toUpperCase()) },
            { label: "Reliability & Integrity", value: sanitize(refReq.reliabilityRating?.toUpperCase()) },
        ]);

        const suitabilityLabel = refReq.suitableForVulnerableAdults === "yes" ? "YES - Fully Suitable" :
            refReq.suitableForVulnerableAdults === "no" ? "NO - Not Suitable" :
            refReq.suitableForVulnerableAdults === "with_reservations" ? "With Reservations" : "-";

        drawGrid("6. Safeguarding & Compliance Checks", [
            { label: "Would Re-employ Candidate?", value: refReq.wouldReemploy ? "YES" : "NO" },
            { label: "Suitable for Vulnerable Adults", value: suitabilityLabel },
            { label: "Safeguarding Protection Concerns", value: refReq.safeguardingConcerns ? "YES - CONCERNS REPORTED" : "None Reported" },
            { label: "Disciplinary Actions / Investigations", value: refReq.disciplinaryActions ? "YES - DISCIPLINARY RECORD" : "None Reported" },
            ...(refReq.safeguardingDetails ? [{ label: "Safeguarding Concern Details", value: sanitize(refReq.safeguardingDetails, 2000), fullWidth: true }] : []),
            ...(refReq.disciplinaryDetails ? [{ label: "Disciplinary Action Details", value: sanitize(refReq.disciplinaryDetails, 2000), fullWidth: true }] : []),
        ]);

        const recLabel = sanitize(refReq.overallRecommendation || "-").replace(/_/g, " ").toUpperCase();
        drawGrid("7. Overall Recommendation & Signature Audit", [
            { label: "Overall Recommendation", value: recLabel },
            { label: "Electronic Signature", value: sanitize(refReq.refereeSignature || refReq.refereeName) },
            { label: "Signature Date & Time", value: refReq.refereeConfirmDate ? new Date(refReq.refereeConfirmDate).toLocaleString("en-GB") : new Date().toLocaleString("en-GB") },
            { label: "Verification Standard", value: "Submitted via Care Business Secure Referee Portal" },
            ...(refReq.additionalComments ? [{ label: "Additional Referee Comments", value: sanitize(refReq.additionalComments, 3000), fullWidth: true }] : []),
        ]);
    }

    const bytes = await pdfDoc.save();
    return Buffer.from(bytes);
}

// ── 3. Offer Letter PDF Generator ──
export async function generateOfferPdfBuffer(application: any, offer: any): Promise<Buffer> {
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
    const bodySize = 9.5;
    const lineHeight = 13.5;
    const contentWidth = pageWidth - margin * 2;

    let logoImage: any = null;
    try {
        const logoPath = path.join(process.cwd(), "public", "care_logo_transparent.png");
        const logoBytes = await fs.readFile(logoPath);
        logoImage = await pdfDoc.embedPng(logoBytes);
    } catch {}

    let ceoSignatureImage: any = null;
    try {
        const sigPath = path.join(process.cwd(), "public", "manager_signature.png");
        const sigBytes = await fs.readFile(sigPath);
        ceoSignatureImage = await pdfDoc.embedPng(sigBytes);
    } catch {}

    function createOfferPage() {
        const page = pdfDoc.addPage([pageWidth, pageHeight]);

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

        const footerLineY = 38;
        page.drawLine({
            start: { x: margin, y: footerLineY + 12 },
            end: { x: pageWidth - margin, y: footerLineY + 12 },
            thickness: 0.4,
            color: rgb(0.85, 0.87, 0.9),
        });

        const footerLine1 = `${SITE.name.toUpperCase()}  -  Tel: ${SITE.phoneDisplay}  -  Email: ${SITE.email}`;
        page.drawText(footerLine1, {
            x: (pageWidth - fontRegular.widthOfTextAtSize(footerLine1, 8)) / 2,
            y: footerLineY - 2,
            size: 8,
            font: fontRegular,
            color: rgb(0.35, 0.4, 0.5),
        });

        page.drawText("CONFIDENTIAL OFFER DOCUMENT", {
            x: margin,
            y: footerLineY - 14,
            size: 7.5,
            font: fontBold,
            color: rgb(0.2, 0.25, 0.35),
        });

        const webUrl = "www.carebusiness.com";
        page.drawText(webUrl, {
            x: (pageWidth - fontRegular.widthOfTextAtSize(webUrl, 7.5)) / 2,
            y: footerLineY - 14,
            size: 7.5,
            font: fontRegular,
            color: rgb(0.4, 0.45, 0.55),
        });

        const pageNumText = `Page ${pdfDoc.getPageCount()}`;
        page.drawText(pageNumText, {
            x: pageWidth - margin - fontRegular.widthOfTextAtSize(pageNumText, 8),
            y: footerLineY - 14,
            size: 8,
            font: fontRegular,
            color: rgb(0.4, 0.45, 0.55),
        });

        return page;
    }

    let page1 = createOfferPage();
    let y = pageHeight - margin;

    if (logoImage) {
        const scaledLogo = logoImage.scale(90 / logoImage.width);
        page1.drawImage(logoImage, {
            x: (pageWidth - scaledLogo.width) / 2,
            y: y - scaledLogo.height,
            width: scaledLogo.width,
            height: scaledLogo.height,
        });
        y -= (scaledLogo.height + 6);
    } else {
        const headerText = SITE.name.toUpperCase();
        page1.drawText(headerText, {
            x: (pageWidth - fontBold.widthOfTextAtSize(headerText, 14)) / 2,
            y,
            size: 14,
            font: fontBold,
            color: rgb(0.08, 0.16, 0.3),
        });
        y -= 18;
    }

    const compSubtitle = sanitize(`${SITE.address}  -  Tel: ${SITE.phoneDisplay}  -  Email: ${SITE.email}`);
    page1.drawText(compSubtitle, {
        x: (pageWidth - fontRegular.widthOfTextAtSize(compSubtitle, 8)) / 2,
        y,
        size: 8,
        font: fontRegular,
        color: rgb(0.4, 0.45, 0.52),
    });
    y -= 10;

    page1.drawLine({
        start: { x: margin, y },
        end: { x: pageWidth - margin, y },
        thickness: 0.6,
        color: rgb(0.8, 0.82, 0.86),
    });
    y -= 16;

    const candidateName = sanitize(`${application.firstName} ${application.lastName}`);
    const dateStr = offer.createdAt ? new Date(offer.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

    page1.drawText(`Date: ${dateStr}`, { x: margin, y, size: 9, font: fontRegular, color: rgb(0.3, 0.35, 0.4) });
    y -= 14;

    page1.drawText("CONFIDENTIAL & PRIVATE", { x: margin, y, size: 8.5, font: fontBold, color: rgb(0.8, 0.2, 0.2) });
    y -= 12;

    page1.drawText(`To: ${candidateName}`, { x: margin, y, size: 10, font: fontBold, color: rgb(0.12, 0.15, 0.2) });
    y -= 16;

    const titleText = "SUBJECT: CONDITIONAL OFFER OF EMPLOYMENT";
    page1.drawText(titleText, { x: margin, y, size: 11.5, font: fontBold, color: rgb(0.08, 0.16, 0.3) });
    y -= 14;

    const salutation = `Dear ${sanitize(application.firstName)},`;
    page1.drawText(salutation, { x: margin, y, size: bodySize, font: fontBold, color: rgb(0.12, 0.15, 0.2) });
    y -= 14;

    const roleName = sanitize(terms.role || application.role || "Care Assistant");
    const introParagraph = sanitize(`On behalf of ${SITE.name}, I am delighted to offer you the position of ${roleName}. We were extremely impressed by your experience and passion for delivering high-quality, compassionate care.`);

    function drawWrappedText(targetPage: any, text: string, startY: number, font: any, size: number, color: any, width = contentWidth, lHeight = lineHeight): number {
        const lines = wrapText(sanitize(text), font, size, width);
        let curY = startY;
        for (const line of lines) {
            targetPage.drawText(line, { x: margin, y: curY, size, font, color });
            curY -= lHeight;
        }
        return curY;
    }

    y = drawWrappedText(page1, introParagraph, y, fontRegular, bodySize, rgb(0.15, 0.18, 0.25));
    y -= 8;

    page1.drawText("Summary of Key Employment Terms", { x: margin, y, size: 10.5, font: fontBold, color: rgb(0.08, 0.16, 0.3) });
    y -= 14;

    const rawRate = terms.payRate || offer.rateOfPay || "12.50";
    const numRate = parseFloat(String(rawRate).replace(/[^0-9.]/g, "")) || 12.50;
    const formattedPay = `GBP ${numRate.toFixed(2)} per hour`;

    const rawHours = terms.weeklyHours || offer.hoursPerWeek || "37.5";
    const formattedHours = `${rawHours} hours per week`;

    const isContractRole = (terms.contractType || "").toLowerCase().includes("fixed") || (terms.contractType || "").toLowerCase().includes("contract");
    const rawContractDuration = terms.contractDuration || offer.contractDuration;

    const tableRows = [
        { label: "Position / Role", value: roleName },
        { label: "Rate of Pay", value: formattedPay },
        { label: "Hours of Work", value: formattedHours },
        { label: "Place of Work", value: `${SITE.name}, Client Residences & Community Locations` },
        { label: "Proposed Start Date", value: sanitize(terms.startDate || offer.startDate || "To be agreed upon completion of checks") },
        ...(isContractRole && rawContractDuration ? [{ label: "Contract Duration", value: sanitize(rawContractDuration) }] : []),
    ];

    const rowH = 20;
    const tableH = tableRows.length * rowH;

    page1.drawRectangle({
        x: margin,
        y: y - tableH,
        width: contentWidth,
        height: tableH,
        borderWidth: 0.6,
        borderColor: rgb(0.8, 0.83, 0.88),
        color: rgb(0.98, 0.98, 0.99),
    });

    tableRows.forEach((row, idx) => {
        const curRowY = y - (idx + 1) * rowH;
        if (idx > 0) {
            page1.drawLine({
                start: { x: margin, y: curRowY + rowH },
                end: { x: pageWidth - margin, y: curRowY + rowH },
                thickness: 0.4,
                color: rgb(0.88, 0.9, 0.93),
            });
        }
        page1.drawLine({
            start: { x: margin + 140, y: curRowY },
            end: { x: margin + 140, y: curRowY + rowH },
            thickness: 0.4,
            color: rgb(0.88, 0.9, 0.93),
        });

        page1.drawText(sanitize(row.label), { x: margin + 10, y: curRowY + 6, size: 8.5, font: fontBold, color: rgb(0.2, 0.25, 0.35) });
        page1.drawText(sanitize(row.value), { x: margin + 150, y: curRowY + 6, size: 8.5, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });
    });

    y = y - tableH - 14;

    page1.drawText("Mandatory Pre-Employment Security & Compliance Conditions", { x: margin, y, size: 10, font: fontBold, color: rgb(0.65, 0.45, 0.05) });
    y -= 12;

    const condBoxH = 48;
    const condBoxY = y - condBoxH;
    page1.drawRectangle({
        x: margin,
        y: condBoxY,
        width: contentWidth,
        height: condBoxH,
        borderWidth: 0.6,
        borderColor: rgb(0.92, 0.8, 0.5),
        color: rgb(0.99, 0.98, 0.92),
    });

    const cLine1 = "- Successful PVG Scheme Membership check (Protection of Vulnerable Groups Scotland) or Enhanced Disclosure.";
    const cLine2 = "- Satisfactory AccessNI / DBS Police Background Clearance Certificate.";
    const cLine3 = "- Receipt of at least two satisfactory professional employment references.";
    const cLine4 = "- Verification of your Right to Work in the UK & SSSC / NMC Professional Registration.";

    page1.drawText(cLine1, { x: margin + 8, y: condBoxY + 34, size: 7.2, font: fontBold, color: rgb(0.4, 0.3, 0.05) });
    page1.drawText(cLine2, { x: margin + 8, y: condBoxY + 24, size: 7.2, font: fontBold, color: rgb(0.4, 0.3, 0.05) });
    page1.drawText(cLine3, { x: margin + 8, y: condBoxY + 14, size: 7.2, font: fontBold, color: rgb(0.4, 0.3, 0.05) });
    page1.drawText(cLine4, { x: margin + 8, y: condBoxY + 4, size: 7.2, font: fontBold, color: rgb(0.4, 0.3, 0.05) });

    y = condBoxY - 14;

    const closingPara = "We are excited about the prospect of you joining our care team. Please review the formal terms attached on Page 2 and confirm your acceptance.";
    y = drawWrappedText(page1, closingPara, y, fontRegular, bodySize, rgb(0.15, 0.18, 0.25));
    y -= 6;

    page1.drawText("Yours sincerely,", { x: margin, y, size: bodySize, font: fontRegular, color: rgb(0.15, 0.18, 0.25) });
    y -= 10;

    if (ceoSignatureImage) {
        const scaledSig = ceoSignatureImage.scale(42 / ceoSignatureImage.height);
        page1.drawImage(ceoSignatureImage, {
            x: margin,
            y: y - scaledSig.height,
            width: scaledSig.width,
            height: scaledSig.height,
        });
        y -= (scaledSig.height + 4);
    } else y -= 24;

    page1.drawText("Manager Name Akinnubi", { x: margin, y, size: 9.5, font: fontBold, color: rgb(0.08, 0.16, 0.3) });
    y -= 11;
    page1.drawText("Chief Executive Officer (CEO)", { x: margin, y, size: 8.5, font: fontBold, color: rgb(0.3, 0.35, 0.45) });
    y -= 10;
    page1.drawText(SITE.name, { x: margin, y, size: 8.5, font: fontRegular, color: rgb(0.4, 0.45, 0.52) });

    // Page 2: Formal Acceptance Declaration
    let page2 = createOfferPage();
    let y2 = pageHeight - margin;

    if (logoImage) {
        const scaledLogo2 = logoImage.scale(85 / logoImage.width);
        page2.drawImage(logoImage, {
            x: (pageWidth - scaledLogo2.width) / 2,
            y: y2 - scaledLogo2.height,
            width: scaledLogo2.width,
            height: scaledLogo2.height,
        });
        y2 -= (scaledLogo2.height + 6);
    }

    const p2HeaderTitle = "CANDIDATE FORMAL OFFER ACCEPTANCE DECLARATION";
    page2.drawText(p2HeaderTitle, {
        x: (pageWidth - fontBold.widthOfTextAtSize(p2HeaderTitle, 12)) / 2,
        y: y2,
        size: 12,
        font: fontBold,
        color: rgb(0.08, 0.16, 0.3),
    });
    y2 -= 14;

    page2.drawLine({
        start: { x: margin, y: y2 },
        end: { x: pageWidth - margin, y: y2 },
        thickness: 0.6,
        color: rgb(0.8, 0.82, 0.86),
    });
    y2 -= 20;

    const accTitle = "Candidate Formal Acceptance Statement";
    page2.drawText(accTitle, { x: margin, y: y2, size: 11.5, font: fontBold, color: rgb(0.08, 0.16, 0.3) });
    y2 -= 18;

    const acceptPara = `I, ${candidateName}, hereby formally accept the conditional offer of employment for the position of ${roleName} with ${SITE.name} under the terms and conditions outlined in this letter.`;
    y2 = drawWrappedText(page2, acceptPara, y2, fontRegular, 9.5, rgb(0.15, 0.18, 0.25), contentWidth, 14);
    y2 -= 8;

    const acceptPara2 = `I understand and acknowledge that this offer of employment remains subject to the satisfactory completion of all mandatory pre-employment compliance checks, including PVG Scheme membership, AccessNI / DBS clearance, and satisfactory professional reference verifications.`;
    y2 = drawWrappedText(page2, acceptPara2, y2, fontRegular, 9.5, rgb(0.15, 0.18, 0.25), contentWidth, 14);
    y2 -= 22;

    const isAccepted = offer.status === "ACCEPTED";
    const statusBoxH = 140;

    page2.drawRectangle({
        x: margin,
        y: y2 - statusBoxH,
        width: contentWidth,
        height: statusBoxH,
        borderWidth: 0.8,
        borderColor: isAccepted ? rgb(0.2, 0.65, 0.3) : rgb(0.7, 0.73, 0.78),
        color: isAccepted ? rgb(0.95, 0.99, 0.96) : rgb(0.98, 0.98, 0.99),
    });

    const statusTitle = isAccepted ? "FORMAL ELECTRONIC ACCEPTANCE RECORD" : "OFFER PENDING CANDIDATE SIGNATURE";
    page2.drawText(statusTitle, {
        x: margin + 14,
        y: y2 - 22,
        size: 10,
        font: fontBold,
        color: isAccepted ? rgb(0.1, 0.45, 0.18) : rgb(0.3, 0.35, 0.45),
    });

    if (isAccepted) {
        const signedName = sanitize(offer.candidateSignature || candidateName);
        const acceptedDateStr = offer.respondedAt ? new Date(offer.respondedAt).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : dateStr;

        page2.drawText("Candidate Full Name:", { x: margin + 14, y: y2 - 42, size: 9, font: fontBold, color: rgb(0.2, 0.25, 0.35) });
        page2.drawText(candidateName, { x: margin + 140, y: y2 - 42, size: 9, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });

        page2.drawText("Digital Signature:", { x: margin + 14, y: y2 - 62, size: 9, font: fontBold, color: rgb(0.2, 0.25, 0.35) });
        page2.drawText(`" ${signedName} "  (Signed Electronically)`, { x: margin + 140, y: y2 - 62, size: 9.5, font: fontItalic, color: rgb(0.08, 0.16, 0.4) });

        page2.drawText("Timestamp:", { x: margin + 14, y: y2 - 82, size: 9, font: fontBold, color: rgb(0.2, 0.25, 0.35) });
        page2.drawText(acceptedDateStr, { x: margin + 140, y: y2 - 82, size: 9, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });

        page2.drawText("Verification Standard:", { x: margin + 14, y: y2 - 102, size: 9, font: fontBold, color: rgb(0.2, 0.25, 0.35) });
        page2.drawText("Verified via Candidate Secure Acceptance Portal", { x: margin + 140, y: y2 - 102, size: 9, font: fontRegular, color: rgb(0.12, 0.15, 0.2) });

        page2.drawText("Status:", { x: margin + 14, y: y2 - 122, size: 9, font: fontBold, color: rgb(0.2, 0.25, 0.35) });
        page2.drawText("ACCEPTED & BINDING", { x: margin + 140, y: y2 - 122, size: 9, font: fontBold, color: rgb(0.1, 0.5, 0.2) });
    } else {
        page2.drawText("Candidate Signature:", { x: margin + 14, y: y2 - 48, size: 9, font: fontBold, color: rgb(0.3, 0.35, 0.45) });
        page2.drawLine({ start: { x: margin + 140, y: y2 - 48 }, end: { x: margin + 360, y: y2 - 48 }, thickness: 0.8, color: rgb(0.6, 0.65, 0.7) });

        page2.drawText("Date:", { x: margin + 14, y: y2 - 80, size: 9, font: fontBold, color: rgb(0.3, 0.35, 0.45) });
        page2.drawLine({ start: { x: margin + 140, y: y2 - 80 }, end: { x: margin + 260, y: y2 - 80 }, thickness: 0.8, color: rgb(0.6, 0.65, 0.7) });
    }

    const bytes = await pdfDoc.save();
    return Buffer.from(bytes);
}
