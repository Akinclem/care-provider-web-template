import { SITE } from "./constants";
import { generateGoogleCalendarUrl, generateOutlookWebCalendarUrl } from "./calendar-links";

export interface EmailTemplate {
    subject: string;
    html: string;
    text: string;
}

export function generateInterviewInviteTemplate(name: string, link: string): EmailTemplate {
    return {
        subject: `Interview Invitation - ${SITE.name}`,
        text: `Dear ${name},\n\nWe are pleased to invite you to an interview for the position you applied for at ${SITE.name}.\nPlease click the following link to select an interview slot:\n${link}\n\nKind regards,\n${SITE.name} Recruitment Team`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                <h2>Interview Invitation</h2>
                <p>Dear ${name},</p>
                <p>We are pleased to invite you to an interview for the position you applied for at <strong>${SITE.name}</strong>.</p>
                <p>Please select a time that works best for you by clicking the button below:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${link}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Schedule Interview</a>
                </div>
                <p>If the button doesn't work, copy and paste this link into your browser:</p>
                <p><a href="${link}">${link}</a></p>
                <p>We look forward to speaking with you!</p>
                <p>Kind regards,<br>The ${SITE.name} Recruitment Team</p>
            </div>
        `
    };
}

export function generateInterviewBookedTemplate(
    name: string,
    datetime: string,
    location: string,
    rescheduleLink?: string,
    startAt?: Date,
    endAt?: Date
): EmailTemplate {
    const isTeamsLink = location.startsWith("http");
    
    const locationHtml = isTeamsLink
        ? `<a href="${location}" style="color: #2563eb; text-decoration: underline; font-weight: bold;">Join Microsoft Teams Meeting</a>`
        : location;
        
    const joinButtonHtml = isTeamsLink
        ? `<div style="text-align: center; margin: 25px 0;">
               <a href="${location}" style="background-color: #2563eb; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 15px; display: inline-block;">🎥 Join Microsoft Teams Meeting</a>
           </div>`
        : "";

    let calendarWebButtonsHtml = "";
    if (startAt && endAt) {
        const googleUrl = generateGoogleCalendarUrl({
            title: `Interview with ${SITE.name}`,
            details: `Interview for position at ${SITE.name}.\nTeams Link: ${isTeamsLink ? location : 'TBC'}`,
            location: isTeamsLink ? location : SITE.name,
            startAt,
            endAt
        });
        const outlookUrl = generateOutlookWebCalendarUrl({
            title: `Interview with ${SITE.name}`,
            details: `Interview for position at ${SITE.name}.\nTeams Link: ${isTeamsLink ? location : 'TBC'}`,
            location: isTeamsLink ? location : SITE.name,
            startAt,
            endAt
        });

        calendarWebButtonsHtml = `
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; margin: 20px 0; text-align: center;">
                <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: bold; color: #475569;">Add appointment to your calendar in 1 click:</p>
                <a href="${googleUrl}" target="_blank" style="display: inline-block; background-color: #ffffff; color: #1e293b; border: 1px solid #cbd5e1; padding: 8px 14px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 12px; margin-right: 6px;">📅 Add to Google Calendar</a>
                <a href="${outlookUrl}" target="_blank" style="display: inline-block; background-color: #ffffff; color: #1e293b; border: 1px solid #cbd5e1; padding: 8px 14px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 12px;">📅 Add to Outlook / Apple</a>
            </div>
        `;
    }

    const rescheduleHtml = rescheduleLink
        ? `<p style="margin-top: 20px;">If you need to select another date or time, please click the link below to reschedule via the candidate portal:</p>
           <div style="text-align: center; margin: 20px 0;">
               <a href="${rescheduleLink}" style="background-color: #f1f5f9; color: #334155; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px; border: 1px solid #cbd5e1;">Reschedule Interview</a>
           </div>`
        : "";
    const rescheduleText = rescheduleLink
        ? `\n\nIf you need to select another date or time, please reschedule here:\n${rescheduleLink}`
        : "";

    return {
        subject: `Interview Confirmed - ${SITE.name}`,
        text: `Dear ${name},\n\nYour interview has been successfully booked.\nDate/Time: ${datetime}\nLocation / Meeting Link: ${location}${rescheduleText}\n\nAn ICS calendar invitation is attached.\n\nKind regards,\n${SITE.name} Recruitment Team`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; background: #ffffff; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
                <h2 style="color: #0f172a; margin-top: 0;">Interview Confirmed</h2>
                <p>Dear ${name},</p>
                <p>Your interview has been successfully booked.</p>
                <ul style="background: #f8fafc; padding: 20px; border-radius: 8px; list-style-type: none; border: 1px solid #e2e8f0;">
                    <li style="margin-bottom: 10px;"><strong>Date & Time:</strong> ${datetime}</li>
                    <li><strong>Meeting Location / Link:</strong> ${locationHtml}</li>
                </ul>
                ${joinButtonHtml}
                ${calendarWebButtonsHtml}
                ${rescheduleHtml}
                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                <p style="font-size: 13px; color: #64748b;">An invitation file (<code>.ics</code>) has also been attached to this email.</p>
                <p style="margin-bottom: 0;">Kind regards,<br>The ${SITE.name} Recruitment Team</p>
            </div>
        `
    };
}

export function generateInterviewManagerNotificationTemplate(
    candidateName: string,
    candidateEmail: string,
    candidateRole: string,
    datetimeStr: string,
    teamsMeetingLink?: string,
    startAt?: Date,
    endAt?: Date
): EmailTemplate {
    const isProgrammatic = !!teamsMeetingLink;
    const subject = isProgrammatic
        ? `[INTERVIEW BOOKED] ${candidateName} - ${candidateRole}`
        : `[ACTION REQUIRED] Interview Booked - ${candidateName}`;

    const text = isProgrammatic
        ? `An interview has been booked automatically via Microsoft Graph:\n\nCandidate: ${candidateName}\nEmail: ${candidateEmail}\nRole: ${candidateRole}\nDate & Time: ${datetimeStr}\nTeams Link: ${teamsMeetingLink}\n\nNo manual action is required.`
        : `An interview has been booked by a candidate:\n\nCandidate: ${candidateName}\nEmail: ${candidateEmail}\nRole: ${candidateRole}\nDate & Time: ${datetimeStr}\n\nPlease book the slot and send the link manually.`;

    const teamsButtonHtml = isProgrammatic
        ? `<div style="text-align: center; margin: 25px 0;">
               <a href="${teamsMeetingLink}" style="background-color: #2563eb; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 15px; display: inline-block;">🎥 Join Microsoft Teams Meeting</a>
           </div>`
        : "";

    let calendarWebButtonsHtml = "";
    if (startAt && endAt && teamsMeetingLink) {
        const googleUrl = generateGoogleCalendarUrl({
            title: `Interview: ${candidateName} (${candidateRole})`,
            details: `Candidate Email: ${candidateEmail}\nRole: ${candidateRole}\nTeams Join Link: ${teamsMeetingLink}`,
            location: teamsMeetingLink,
            startAt,
            endAt
        });
        const outlookUrl = generateOutlookWebCalendarUrl({
            title: `Interview: ${candidateName} (${candidateRole})`,
            details: `Candidate Email: ${candidateEmail}\nRole: ${candidateRole}\nTeams Join Link: ${teamsMeetingLink}`,
            location: teamsMeetingLink,
            startAt,
            endAt
        });

        calendarWebButtonsHtml = `
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 8px; margin: 20px 0; text-align: center;">
                <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: bold; color: #475569;">Add appointment to your manager calendar in 1 click:</p>
                <a href="${googleUrl}" target="_blank" style="display: inline-block; background-color: #ffffff; color: #1e293b; border: 1px solid #cbd5e1; padding: 7px 12px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 11px; margin-right: 6px;">📅 Add to Google Calendar</a>
                <a href="${outlookUrl}" target="_blank" style="display: inline-block; background-color: #ffffff; color: #1e293b; border: 1px solid #cbd5e1; padding: 7px 12px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 11px;">📅 Add to Outlook / Apple</a>
            </div>
        `;
    }

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 32px;">
            <h2 style="color: #0f172a; margin-top: 0; border-bottom: 2px solid #2563eb; padding-bottom: 8px;">Interview Booked Automatically</h2>
            <p style="font-size: 14px; color: #2563eb; font-weight: bold;">This interview event has been automatically added to your Outlook calendar via Microsoft Graph.</p>
            
            <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 16px; border-radius: 6px; margin: 20px 0;">
                <p style="margin: 0 0 8px 0;"><strong>Candidate Name:</strong> ${candidateName}</p>
                <p style="margin: 0 0 8px 0;"><strong>Email:</strong> <a href="mailto:${candidateEmail}">${candidateEmail}</a></p>
                <p style="margin: 0 0 8px 0;"><strong>Applied Role:</strong> ${candidateRole}</p>
                <p style="margin: 0;"><strong>Date & Time:</strong> ${datetimeStr}</p>
            </div>

            ${teamsButtonHtml}
            ${calendarWebButtonsHtml}

            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">This booking is registered in the Recruitment Admin Portal under Applications.</p>
        </div>
    `;

    return { subject, text, html };
}

export function generateShortlistedTemplate(name: string): EmailTemplate {
    return {
        subject: `Application Update - ${SITE.name}`,
        text: `Dear ${name},\n\nGood news! Your application has been shortlisted for the next stage.\nWe will be in touch shortly with next steps.\n\nKind regards,\n${SITE.name} Recruitment Team`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                <h2>Application Update</h2>
                <p>Dear ${name},</p>
                <p>Good news! Your application has been <strong>shortlisted</strong> for the next stage of our recruitment process.</p>
                <p>We will be in touch shortly with next steps.</p>
                <p>Kind regards,<br>The ${SITE.name} Recruitment Team</p>
            </div>
        `
    };
}

export function generateRejectedTemplate(name: string): EmailTemplate {
    return {
        subject: `Application Update - ${SITE.name}`,
        text: `Dear ${name},\n\nThank you for applying to ${SITE.name}. After careful consideration, we will not be moving forward with your application at this time.\nWe wish you the best in your job search.\n\nKind regards,\n${SITE.name} Recruitment Team`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                <h2>Application Update</h2>
                <p>Dear ${name},</p>
                <p>Thank you for taking the time to apply to <strong>${SITE.name}</strong>.</p>
                <p>After careful consideration, we regret to inform you that we will not be moving forward with your application at this time.</p>
                <p>We appreciate your interest in joining our team and wish you the best in your job search.</p>
                <p>Kind regards,<br>The ${SITE.name} Recruitment Team</p>
            </div>
        `
    };
}

export function generateOfferedTemplate(name: string, role: string, offerLink: string): EmailTemplate {
    return {
        subject: `Job Offer - ${SITE.name}`,
        text: `Dear ${name},\n\nCongratulations! We are thrilled to offer you the position of ${role} at ${SITE.name}.\nPlease click the following link to review and accept your offer: ${offerLink}\n\nKind regards,\n${SITE.name} Recruitment Team`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                <h2>Congratulations!</h2>
                <p>Dear ${name},</p>
                <p>We are thrilled to formally offer you the position of <strong>${role}</strong> at <strong>${SITE.name}</strong>.</p>
                <p>Please click the button below to review your offer details and securely accept it.</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${offerLink}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Review & Accept Offer</a>
                </div>
                <p>If the button doesn't work, copy and paste this link: <br> <a href="${offerLink}">${offerLink}</a></p>
                <p>We look forward to welcoming you to the team!</p>
                <p>Kind regards,<br>The ${SITE.name} Recruitment Team</p>
            </div>
        `
    };
}

export function generateFreeAssessmentClientTemplate(
    name: string,
    modeStr: string,
    datetimeStr: string,
    teamsLink?: string,
    postcode?: string,
    startAt?: Date,
    endAt?: Date
): EmailTemplate {
    const isVirtual = !!teamsLink;
    const subject = `Your Care Assessment Booking - ${SITE.name}`;
    const text = `Dear ${name},\n\nThank you for booking a free, no-obligation care assessment with ${SITE.name}.\n\nAssessment Mode: ${modeStr}\nScheduled Date & Time: ${datetimeStr}${postcode ? `\nPostcode: ${postcode}` : ""}${teamsLink ? `\nMicrosoft Teams Link: ${teamsLink}` : ""}\n\nOur care manager looks forward to speaking with you.\n\nWarm regards,\n${SITE.name} Care Team`;

    const teamsButtonHtml = isVirtual ? `
        <div style="text-align: center; margin: 25px 0;">
            <a href="${teamsLink}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 15px;">
                🎥 Join Microsoft Teams Assessment
            </a>
        </div>
        <p style="font-size: 13px; color: #64748b; text-align: center;">Direct Link: <a href="${teamsLink}" style="color: #2563eb;">${teamsLink}</a></p>
    ` : "";

    let calendarWebButtonsHtml = "";
    if (startAt && endAt) {
        const googleUrl = generateGoogleCalendarUrl({
            title: `Care Assessment with ${SITE.name}`,
            details: `Care Assessment (${modeStr}).\nTeams Link: ${teamsLink || 'N/A'}`,
            location: teamsLink || postcode || SITE.name,
            startAt,
            endAt
        });
        const outlookUrl = generateOutlookWebCalendarUrl({
            title: `Care Assessment with ${SITE.name}`,
            details: `Care Assessment (${modeStr}).\nTeams Link: ${teamsLink || 'N/A'}`,
            location: teamsLink || postcode || SITE.name,
            startAt,
            endAt
        });

        calendarWebButtonsHtml = `
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 8px; margin: 20px 0; text-align: center;">
                <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: bold; color: #475569;">Add appointment to your calendar in 1 click:</p>
                <a href="${googleUrl}" target="_blank" style="display: inline-block; background-color: #ffffff; color: #1e293b; border: 1px solid #cbd5e1; padding: 7px 12px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 11px; margin-right: 6px;">📅 Add to Google Calendar</a>
                <a href="${outlookUrl}" target="_blank" style="display: inline-block; background-color: #ffffff; color: #1e293b; border: 1px solid #cbd5e1; padding: 7px 12px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 11px;">📅 Add to Outlook / Apple</a>
            </div>
        `;
    }

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 32px;">
            <h2 style="color: #0f172a; margin-top: 0;">Care Assessment Scheduled</h2>
            <p>Dear ${name},</p>
            <p>Thank you for requesting a free, no-obligation care assessment with <strong>${SITE.name}</strong>.</p>
            
            <div style="background-color: #f8fafc; border-left: 4px solid #0284c7; padding: 16px; border-radius: 6px; margin: 20px 0;">
                <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Assessment Type:</strong> ${modeStr}</p>
                <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Date & Time:</strong> ${datetimeStr}</p>
                ${postcode ? `<p style="margin: 0; font-size: 14px;"><strong>Location / Postcode:</strong> ${postcode}</p>` : ""}
            </div>

            ${teamsButtonHtml}
            ${calendarWebButtonsHtml}

            <p style="font-size: 13px; color: #64748b;">
                An invitation file (<code>.ics</code>) has also been attached to this email.
            </p>

            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="font-size: 13px; color: #64748b;">Need to adjust your time or ask a question before we meet? Reply to this email or call our care specialists directly.</p>
            <p style="margin-bottom: 0;">Warm regards,<br><strong>The ${SITE.name} Care Team</strong></p>
        </div>
    `;

    return { subject, text, html };
}

export function generateFreeAssessmentManagerTemplate(
    clientName: string,
    clientEmail: string,
    clientPhone: string | undefined,
    modeStr: string,
    recipient: string,
    urgency: string,
    postcode: string | undefined,
    datetimeStr: string,
    message: string,
    teamsLink?: string
): EmailTemplate {
    const isVirtual = !!teamsLink;
    const subject = `[CARE ASSESSMENT CONFIRMED] ${clientName} - ${modeStr} (${urgency})`;
    const text = `Free Care Assessment Request Received & Auto-Scheduled:\n\nClient Name: ${clientName}\nEmail: ${clientEmail}\nPhone: ${clientPhone || "N/A"}\nAssessment Mode: ${modeStr}\nCare Recipient: ${recipient}\nUrgency: ${urgency}\nPostcode: ${postcode || "N/A"}\nScheduled Time: ${datetimeStr}${teamsLink ? `\nTeams Meeting Link: ${teamsLink}` : ""}\n\nClient Notes:\n${message}`;

    const teamsHtml = isVirtual ? `
        <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; padding: 14px 18px; border-radius: 8px; margin-top: 15px;">
            <p style="margin: 0; font-weight: bold; color: #1e40af; font-size: 14px;">🎥 Microsoft Teams Video Call Generated:</p>
            <p style="margin: 8px 0 0 0;"><a href="${teamsLink}" style="background-color: #2563eb; color: #ffffff; padding: 8px 16px; text-decoration: none; border-radius: 6px; font-bold: true; font-size: 12px; display: inline-block;">Join Microsoft Teams Meeting Now</a></p>
        </div>
    ` : "";

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 32px;">
            <h2 style="color: #0f172a; margin-top: 0; border-bottom: 2px solid #0284c7; padding-bottom: 8px;">Care Assessment Scheduled Automatically</h2>
            <p style="font-size: 13px; color: #0284c7; font-weight: bold;">This appointment has been automatically added to your Outlook calendar via Microsoft Graph.</p>
            
            <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; padding: 16px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0 0 8px 0;"><strong>Client Name:</strong> ${clientName}</p>
                <p style="margin: 0 0 8px 0;"><strong>Email:</strong> <a href="mailto:${clientEmail}">${clientEmail}</a></p>
                <p style="margin: 0 0 8px 0;"><strong>Phone:</strong> ${clientPhone || "N/A"}</p>
                <p style="margin: 0 0 8px 0;"><strong>Assessment Mode:</strong> ${modeStr}</p>
                <p style="margin: 0 0 8px 0;"><strong>Care Recipient:</strong> ${recipient}</p>
                <p style="margin: 0 0 8px 0;"><strong>Urgency Level:</strong> <span style="color: #d97706; font-weight: bold;">${urgency}</span></p>
                <p style="margin: 0 0 8px 0;"><strong>Location / Postcode:</strong> ${postcode || "N/A"}</p>
                <p style="margin: 0;"><strong>Requested Date & Time:</strong> ${datetimeStr}</p>
            </div>

            ${teamsHtml}

            <h4 style="margin-top: 20px; color: #0f172a;">Client Message / Care Notes:</h4>
            <div style="background-color: #f1f5f9; padding: 14px; border-radius: 6px; font-style: italic; font-size: 14px; color: #334155;">
                ${message}
            </div>

            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">This assessment is logged in the Admin Portal under Care Assessments.</p>
        </div>
    `;

    return { subject, text, html };
}
