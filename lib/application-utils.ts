import type { JobApplication, ReferenceRequest } from "@/generated/prisma";

export function formatApplicationSummary(app: JobApplication, references: ReferenceRequest[]): string {
    const divider = "=".repeat(60);
    const subDivider = "-".repeat(60);

    let output = "";
    output += `${divider}\n`;
    output += `Care Business Group - FULL APPLICATION RECORD\n`;
    output += `${divider}\n\n`;

    output += `PERSONAL DETAILS\n`;
    output += `${subDivider}\n`;
    output += `Full Name:      ${app.title} ${app.firstName} ${app.lastName}\n`;
    output += `Email:          ${app.email}\n`;
    output += `Phone:          ${app.phone}\n`;
    output += `Date of Birth:  ${app.dateOfBirth}\n`;
    output += `Nationality:    ${app.nationality}\n`;
    output += `Address:        ${app.address}, ${app.city}, ${app.postcode}\n\n`;

    output += `RIGHT TO WORK & ELIGIBILITY\n`;
    output += `${subDivider}\n`;
    output += `Right to Work:  ${app.rightToWork ? "Yes" : "No"}\n`;
    output += `Type:           ${app.rightToWorkType || "N/A"}\n`;
    output += `Visa Expiry:    ${app.visaExpiryDate || "N/A"}\n`;
    output += `Share Code:     ${app.shareCode || "N/A"}\n\n`;

    output += `PROFESSIONAL REGISTRATIONS\n`;
    output += `${subDivider}\n`;
    output += `PVG Member:     ${app.pvgMember ? "Yes" : "No"}\n`;
    output += `PVG Number:     ${app.pvgMembershipNumber || "N/A"}\n`;
    output += `SSSC Registered: ${app.ssscRegistered ? "Yes" : "No"}\n`;
    output += `SSSC Number:    ${app.ssscNumber || "N/A"}\n`;
    output += `NMC Registered:  ${app.nmcRegistered ? "Yes" : "No"}\n`;
    output += `NMC PIN:        ${app.nmcPinNumber || "N/A"}\n\n`;

    output += `QUALIFICATIONS & EXPERIENCE\n`;
    output += `${subDivider}\n`;
    output += `Experience:     ${app.yearsExperience} years\n`;
    output += `Summary:\n${app.experienceDetails || "No summary provided"}\n\n`;
    
    if (app.qualifications) {
        try {
            const quals = JSON.parse(app.qualifications);
            output += `Qualifications List:\n`;
            quals.forEach((q: any) => {
                output += `- ${q.name} (${q.level}) at ${q.institution}, ${q.year}\n`;
            });
        } catch {
            output += `Qualifications (Raw): ${app.qualifications}\n`;
        }
    }
    output += `\n`;

    output += `EMPLOYMENT HISTORY\n`;
    output += `${subDivider}\n`;
    if (app.employmentHistory) {
        try {
            const history = JSON.parse(app.employmentHistory);
            history.forEach((h: any) => {
                output += `Employer: ${h.employer}\n`;
                output += `Role:     ${h.role}\n`;
                output += `Dates:    ${h.startDate} to ${h.endDate}\n`;
                output += `Reason for Leaving: ${h.reasonForLeaving}\n`;
                output += `Duties:   ${h.duties}\n`;
                output += `-`.repeat(30) + "\n";
            });
        } catch {
            output += `History (Raw): ${app.employmentHistory}\n`;
        }
    } else {
        output += `No employment history provided.\n`;
    }
    output += `\n`;

    output += `AVAILABILITY\n`;
    output += `${subDivider}\n`;
    output += `Weekly Hours:   ${app.weeklyHours || "N/A"}\n`;
    output += `Earliest Start: ${app.earliestStartDate || "N/A"}\n`;
    output += `Days:           ${app.availableDays || "N/A"}\n`;
    output += `Shifts:         ${app.availableShifts || "N/A"}\n\n`;

    output += `REFERENCE REQUESTS & RESPONSES\n`;
    output += `${subDivider}\n`;
    if (references.length > 0) {
        references.forEach(r => {
            output += `Referee: ${r.refereeName} (${r.refereeOrg})\n`;
            output += `Email:   ${r.refereeEmail}\n`;
            output += `Status:  ${r.status.toUpperCase()}\n`;
            if (r.completedAt) {
                output += `Completed Date: ${r.completedAt.toISOString()}\n`;
                // Add reference content here if it existed in the model, 
                // but schema only shows request tracking. 
                // References might be stored separately?
            }
            output += `-`.repeat(30) + "\n";
        });
    } else {
        output += `No reference requests found.\n`;
    }
    output += `\n`;

    output += `DECLARATIONS\n`;
    output += `${subDivider}\n`;
    output += `Criminal Convictions:  ${app.criminalConvictions ? "Yes" : "No"}\n`;
    if (app.convictionDetails) output += `Details: ${app.convictionDetails}\n`;
    output += `Fit for Role:          ${app.fitForRole ? "Yes" : "No"}\n`;
    output += `GDPR Consent:          ${app.gdprConsent ? "Yes" : "No"}\n`;
    output += `Declaration Signed:    ${app.declarationSigned ? "Yes" : "No"}\n\n`;

    output += `${divider}\n`;
    output += `End of Record - Generated on ${new Date().toLocaleString()}\n`;
    output += `${divider}\n`;

    return output;
}
