import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Generates an HTML recruitment evidence pack for a staff member
// Can be printed to PDF by the browser (Ctrl+P / Print)
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const staff = await prisma.staff.findUnique({ where: { id } });
    if (!staff) {
        return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }

    // Get the original application
    const app = await prisma.jobApplication.findUnique({ where: { id: staff.applicationId } });

    // Get completed references
    const references = await prisma.referenceRequest.findMany({
        where: { applicationId: staff.applicationId },
        orderBy: { createdAt: "asc" },
    });

    const fullName = `${staff.title} ${staff.firstName} ${staff.lastName}`;
    const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

    // Parse JSON fields safely
    const parseJSON = <T>(val: string | null, fallback: T): T => {
        if (!val) return fallback;
        try { return JSON.parse(val) as T; } catch { return fallback; }
    };

    type EmpEntry = { employer: string; role: string; startDate: string; endDate: string; duties: string; reasonForLeaving: string };
    type RefEntry = { name: string; relationship: string; organisation: string; phone: string; email: string; isEmployer: boolean };

    const empHistory = parseJSON<EmpEntry[]>(app?.employmentHistory ?? null, []);
    const appRefs = parseJSON<RefEntry[]>(app?.references ?? null, []);
    const atsBreakdown = parseJSON<Record<string, number>>(app?.atsBreakdown ?? null, {});
    const checklist = parseJSON<Record<string, boolean>>(staff.onboardingChecklist, {});

    const ratingLabel = (r: string | null) => {
        if (!r) return "—";
        return r.charAt(0).toUpperCase() + r.slice(1);
    };

    const yesNo = (v: boolean | null | undefined) => v ? "Yes" : "No";

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Recruitment Evidence Pack — ${fullName}</title>
<style>
  @media print { body { margin: 0; } .no-print { display: none !important; } .page-break { page-break-before: always; } }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 11pt; color: #1a2942; line-height: 1.5; padding: 20px; }
  .header { background: linear-gradient(135deg, #0a1628, #1a3a6b); color: white; padding: 30px; border-radius: 8px; margin-bottom: 30px; }
  .header h1 { font-size: 22pt; margin-bottom: 4px; }
  .header p { opacity: 0.85; font-size: 10pt; }
  .header .badge { display: inline-block; background: rgba(255,255,255,0.15); padding: 4px 12px; border-radius: 20px; font-size: 9pt; margin-top: 8px; }
  .section { margin-bottom: 24px; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
  .section-title { background: #f1f5f9; padding: 10px 16px; font-weight: 700; font-size: 12pt; border-bottom: 1px solid #e2e8f0; }
  .section-body { padding: 16px; }
  table { width: 100%; border-collapse: collapse; }
  table td { padding: 6px 12px; vertical-align: top; border-bottom: 1px solid #f1f5f9; }
  table td:first-child { font-weight: 600; width: 200px; color: #475569; font-size: 10pt; }
  .badge-pass { background: #dcfce7; color: #166534; padding: 2px 10px; border-radius: 12px; font-size: 9pt; font-weight: 600; }
  .badge-fail { background: #fee2e2; color: #991b1b; padding: 2px 10px; border-radius: 12px; font-size: 9pt; font-weight: 600; }
  .badge-neutral { background: #f1f5f9; color: #475569; padding: 2px 10px; border-radius: 12px; font-size: 9pt; font-weight: 600; }
  .ref-block { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; margin-bottom: 14px; }
  .ref-block h4 { font-size: 11pt; margin-bottom: 4px; }
  .ref-block .meta { font-size: 9pt; color: #64748b; margin-bottom: 10px; }
  .rating-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 20px; }
  .rating-row { display: flex; justify-content: space-between; font-size: 10pt; padding: 3px 0; border-bottom: 1px dotted #e2e8f0; }
  .flag-red { color: #dc2626; font-weight: 700; }
  .flag-green { color: #16a34a; font-weight: 600; }
  .checklist-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 20px; font-size: 10pt; }
  .check-item { display: flex; align-items: center; gap: 6px; padding: 3px 0; }
  .check-yes { color: #16a34a; }
  .check-no { color: #dc2626; }
  .watermark { text-align: center; font-size: 9pt; color: #94a3b8; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
  .print-btn { position: fixed; top: 20px; right: 20px; background: #1a3a6b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-size: 12pt; cursor: pointer; z-index: 100; }
  .print-btn:hover { background: #0a1628; }
  .emp-block { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 10px; }
</style>
</head>
<body>

<button class="print-btn no-print" onclick="window.print()">🖨 Print / Save as PDF</button>

<div class="header">
  <h1>Recruitment Evidence Pack</h1>
  <p>Zenith Assure Care Group — Care Inspectorate Reg. CS2024381756</p>
  <div class="badge">Staff No: ${staff.staffNumber} · Generated: ${today}</div>
</div>

<!-- 1. Personal Details -->
<div class="section">
  <div class="section-title">1. Personal Details</div>
  <div class="section-body">
    <table>
      <tr><td>Full Name</td><td>${fullName}</td></tr>
      <tr><td>Date of Birth</td><td>${staff.dateOfBirth}</td></tr>
      <tr><td>Nationality</td><td>${staff.nationality}</td></tr>
      <tr><td>Email</td><td>${staff.email}</td></tr>
      <tr><td>Phone</td><td>${staff.phone}</td></tr>
      <tr><td>Address</td><td>${staff.address}, ${staff.city}, ${staff.postcode}</td></tr>
      <tr><td>NI Number</td><td>${staff.niNumber || "Not yet provided"}</td></tr>
      <tr><td>Emergency Contact</td><td>${staff.emergencyContact || "Not yet provided"}</td></tr>
    </table>
  </div>
</div>

<!-- 2. Role & Employment -->
<div class="section">
  <div class="section-title">2. Role & Employment</div>
  <div class="section-body">
    <table>
      <tr><td>Position Applied For</td><td>${staff.role}</td></tr>
      <tr><td>Staff Number</td><td>${staff.staffNumber}</td></tr>
      <tr><td>Contract Type</td><td>${staff.contractType}</td></tr>
      <tr><td>Weekly Hours</td><td>${staff.weeklyHours || "—"}</td></tr>
      <tr><td>Start Date</td><td>${staff.startDate || "TBC"}</td></tr>
      <tr><td>Status</td><td>${staff.status}</td></tr>
    </table>
  </div>
</div>

<!-- 3. ATS Screening -->
${app ? `
<div class="section">
  <div class="section-title">3. ATS Screening Results</div>
  <div class="section-body">
    <table>
      <tr><td>ATS Score</td><td><strong>${app.atsScore}/100</strong> <span class="${app.atsResult === "pass" ? "badge-pass" : app.atsResult === "fail" ? "badge-fail" : "badge-neutral"}">${app.atsResult?.toUpperCase()}</span></td></tr>
      ${Object.entries(atsBreakdown).map(([k, v]) => `<tr><td>${k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</td><td>${v} pts</td></tr>`).join("")}
      <tr><td>Application Date</td><td>${new Date(app.createdAt).toLocaleDateString("en-GB")}</td></tr>
    </table>
    ${app.screeningNotes ? `<p style="margin-top: 10px; font-size: 10pt; color: #475569;">${app.screeningNotes}</p>` : ""}
  </div>
</div>
` : ""}

<!-- 4. Compliance & Regulatory -->
<div class="section">
  <div class="section-title">4. Compliance & Regulatory</div>
  <div class="section-body">
    <table>
      <tr><td>Right to Work</td><td>${yesNo(staff.rightToWork)} ${staff.rightToWorkType ? `(${staff.rightToWorkType})` : ""} ${staff.rightToWorkVerified ? '<span class="badge-pass">Verified</span>' : '<span class="badge-fail">Not Verified</span>'}</td></tr>
      <tr><td>PVG Scheme Member</td><td>${yesNo(staff.pvgMember)} ${staff.pvgMembershipNumber ? `(${staff.pvgMembershipNumber})` : ""} ${staff.pvgVerified ? '<span class="badge-pass">Verified</span>' : '<span class="badge-fail">Not Verified</span>'}</td></tr>
      <tr><td>SSSC Registered</td><td>${yesNo(staff.ssscRegistered)} ${staff.ssscNumber ? `(${staff.ssscNumber})` : ""} ${staff.ssscVerified ? '<span class="badge-pass">Verified</span>' : '<span class="badge-fail">Not Verified</span>'}</td></tr>
      ${staff.nmcRegistered ? `<tr><td>NMC Registered</td><td>Yes ${staff.nmcPinNumber ? `(PIN: ${staff.nmcPinNumber})` : ""}</td></tr>` : ""}
      <tr><td>Driving Licence</td><td>${yesNo(staff.hasDrivingLicense)}</td></tr>
      <tr><td>Own Vehicle</td><td>${yesNo(staff.hasOwnVehicle)}</td></tr>
      ${app ? `
      <tr><td>Criminal Convictions</td><td>${app.criminalConvictions ? '<span class="flag-red">Yes</span>' : '<span class="flag-green">No</span>'} ${app.convictionDetails ? ` — ${app.convictionDetails}` : ""}</td></tr>
      <tr><td>Fit for Role</td><td>${yesNo(app.fitForRole)} ${app.healthConditions ? ` — ${app.healthConditions}` : ""}</td></tr>
      ` : ""}
    </table>
  </div>
</div>

<!-- 5. Employment History -->
${empHistory.length > 0 ? `
<div class="section">
  <div class="section-title">5. Employment History</div>
  <div class="section-body">
    ${empHistory.map(e => `
    <div class="emp-block">
      <strong>${e.role}</strong> at ${e.employer}<br>
      <span style="font-size: 9pt; color: #64748b;">${e.startDate} — ${e.endDate || "Present"}</span>
      ${e.duties ? `<p style="font-size: 10pt; margin-top: 4px;">${e.duties}</p>` : ""}
      ${e.reasonForLeaving ? `<p style="font-size: 9pt; color: #64748b; margin-top: 2px;">Reason for leaving: ${e.reasonForLeaving}</p>` : ""}
    </div>
    `).join("")}
  </div>
</div>
` : ""}

<!-- 6. Referees Listed on Application -->
${appRefs.length > 0 ? `
<div class="section">
  <div class="section-title">6. Referees Listed on Application</div>
  <div class="section-body">
    ${appRefs.map(r => `
    <div class="emp-block">
      <strong>${r.name}</strong> — ${r.relationship} ${r.isEmployer ? "(Employer)" : "(Character)"}<br>
      <span style="font-size: 9pt; color: #64748b;">${r.organisation} · ${r.email} · ${r.phone || "—"}</span>
    </div>
    `).join("")}
  </div>
</div>
` : ""}

<div class="page-break"></div>

<!-- 7. Reference Responses -->
${references.length > 0 ? `
<div class="section">
  <div class="section-title">7. Reference Responses</div>
  <div class="section-body">
    ${references.map((ref, i) => `
    <div class="ref-block">
      <h4>Reference ${i + 1}: ${ref.refereeName} ${ref.isEmployer ? "(Employer)" : "(Character)"}</h4>
      <div class="meta">${ref.refereeOrg} — ${ref.refereeRelation} · Status: ${ref.status.toUpperCase()} ${ref.completedAt ? `· Completed: ${new Date(ref.completedAt).toLocaleDateString("en-GB")}` : ""}</div>
      ${ref.status === "completed" ? `
      <table>
        <tr><td>Job Title Held</td><td>${ref.jobTitle || "—"}</td></tr>
        <tr><td>Employment Period</td><td>${ref.employmentStartDate || "—"} to ${ref.employmentEndDate || "—"}</td></tr>
        <tr><td>Reason for Leaving</td><td>${ref.reasonForLeaving || "—"}</td></tr>
        ${ref.dutiesDescription ? `<tr><td>Duties</td><td>${ref.dutiesDescription}</td></tr>` : ""}
      </table>
      <div style="margin-top: 12px;">
        <strong style="font-size: 10pt;">Performance Ratings</strong>
        <div class="rating-grid" style="margin-top: 6px;">
          <div class="rating-row"><span>Attendance</span><span>${ratingLabel(ref.attendanceRating)}</span></div>
          <div class="rating-row"><span>Punctuality</span><span>${ratingLabel(ref.punctualityRating)}</span></div>
          <div class="rating-row"><span>Competence</span><span>${ratingLabel(ref.competenceRating)}</span></div>
          <div class="rating-row"><span>Conduct</span><span>${ratingLabel(ref.conductRating)}</span></div>
          <div class="rating-row"><span>Teamwork</span><span>${ratingLabel(ref.teamworkRating)}</span></div>
          <div class="rating-row"><span>Reliability</span><span>${ratingLabel(ref.reliabilityRating)}</span></div>
        </div>
      </div>
      <table style="margin-top: 12px;">
        <tr><td>Would Re-employ</td><td>${ref.wouldReemploy || "—"}</td></tr>
        <tr><td>Safeguarding Concerns</td><td class="${ref.safeguardingConcerns ? "flag-red" : "flag-green"}">${ref.safeguardingConcerns ? "YES — " + (ref.safeguardingDetails || "") : "None"}</td></tr>
        <tr><td>Disciplinary Actions</td><td class="${ref.disciplinaryActions ? "flag-red" : "flag-green"}">${ref.disciplinaryActions ? "YES — " + (ref.disciplinaryDetails || "") : "None"}</td></tr>
        <tr><td>Suitable for Vulnerable Adults</td><td>${ref.suitableForVulnerableAdults?.replace(/_/g, " ").replace(/\\b\\w/g, (c: string) => c.toUpperCase()) || "—"}</td></tr>
        <tr><td>Overall Recommendation</td><td><strong>${ref.overallRecommendation?.replace(/_/g, " ").replace(/\\b\\w/g, (c: string) => c.toUpperCase()) || "—"}</strong></td></tr>
        ${ref.additionalComments ? `<tr><td>Additional Comments</td><td>${ref.additionalComments}</td></tr>` : ""}
        <tr><td>Signed</td><td>${ref.refereeSignature || "—"} ${ref.refereeConfirmDate ? `(${ref.refereeConfirmDate})` : ""}</td></tr>
      </table>
      ` : `<p style="font-size: 10pt; color: #94a3b8;">Reference not yet completed.</p>`}
    </div>
    `).join("")}
  </div>
</div>
` : `
<div class="section">
  <div class="section-title">7. Reference Responses</div>
  <div class="section-body"><p style="color: #94a3b8;">No reference requests recorded.</p></div>
</div>
`}

<!-- 8. Interview Notes -->
${app?.interviewNotes ? `
<div class="section">
  <div class="section-title">8. Interview Notes</div>
  <div class="section-body">
    ${app.interviewDate ? `<p style="font-size: 10pt; color: #64748b; margin-bottom: 8px;">Interview Date: ${new Date(app.interviewDate).toLocaleDateString("en-GB")}</p>` : ""}
    <p style="white-space: pre-wrap;">${app.interviewNotes}</p>
  </div>
</div>
` : ""}

<!-- 9. Onboarding Checklist -->
<div class="section">
  <div class="section-title">${app?.interviewNotes ? "9" : "8"}. Onboarding Checklist</div>
  <div class="section-body">
    <div class="checklist-grid">
      ${Object.entries(checklist).map(([k, v]) => `
      <div class="check-item">
        <span class="${v ? "check-yes" : "check-no"}">${v ? "✓" : "✗"}</span>
        <span>${k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</span>
      </div>
      `).join("")}
    </div>
  </div>
</div>

<!-- 10. Cover Letter -->
${app?.coverLetter ? `
<div class="section">
  <div class="section-title">Cover Letter / Personal Statement</div>
  <div class="section-body">
    <p style="white-space: pre-wrap;">${app.coverLetter}</p>
  </div>
</div>
` : ""}

<div class="watermark">
  <strong>CONFIDENTIAL — Recruitment Evidence Pack</strong><br>
  Zenith Assure Care Group · Care Inspectorate Reg. CS2024381756 · SSSC Reg. SSSC-2024-0473<br>
  Generated ${today} · ${fullName} (${staff.staffNumber})<br>
  This document forms part of the evidenced safer recruitment process in accordance with the<br>
  National Care Standards, Care Inspectorate requirements, and SSSC Codes of Practice.
</div>

</body>
</html>`;

    return new NextResponse(html, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
    });
}
