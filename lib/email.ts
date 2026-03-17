/**
 * Email service using Resend for sending reference requests and reminders.
 * Falls back to console logging when RESEND_API_KEY is not configured.
 */
import { Resend } from "resend";
import { SITE } from "./constants";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = process.env.EMAIL_FROM || `${SITE.name} <noreply@zenithassure.co.uk>`;

function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3010";
}

export async function sendReferenceRequestEmail(params: {
  refereeName: string;
  refereeEmail: string;
  applicantName: string;
  applicantRole: string;
  refereeOrg: string;
  token: string;
}) {
  const formUrl = `${getBaseUrl()}/references/${encodeURIComponent(params.token)}`;

  const subject = `Reference Request — ${params.applicantName} (${SITE.name})`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f6f9;color:#1a2744;">
<div style="max-width:600px;margin:0 auto;padding:32px 16px;">
  <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1a2744,#2a3a5c);padding:32px;text-align:center;">
      <h1 style="color:white;margin:0;font-size:24px;">${SITE.name}</h1>
      <p style="color:#94a3b8;margin:8px 0 0;font-size:14px;">Employment Reference Request</p>
    </div>
    <div style="padding:32px;">
      <p style="font-size:16px;line-height:1.6;">Dear ${params.refereeName},</p>
      <p style="font-size:15px;line-height:1.6;color:#374151;">
        <strong>${params.applicantName}</strong> has applied for the position of
        <strong>${params.applicantRole}</strong> at ${SITE.name} and has named you as a referee.
      </p>
      <p style="font-size:15px;line-height:1.6;color:#374151;">
        We would be grateful if you could complete a brief online reference form.
        This should take approximately 5–10 minutes.
      </p>
      <div style="text-align:center;margin:32px 0;">
        <a href="${formUrl}" style="display:inline-block;background:linear-gradient(135deg,#4f7cff,#3b66e0);color:white;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:600;font-size:16px;">
          Complete Reference Form
        </a>
      </div>
      <p style="font-size:13px;color:#6b7280;line-height:1.5;">
        This link will expire in 14 days. If you have any questions, please contact us at
        <a href="mailto:${SITE.email}" style="color:#4f7cff;">${SITE.email}</a> or call ${SITE.phone}.
      </p>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;">
      <p style="font-size:12px;color:#9ca3af;line-height:1.5;">
        <strong>Privacy Notice:</strong> The information you provide will be used solely for the purpose of
        assessing the suitability of the applicant for employment with ${SITE.name}. Your response
        will be stored securely and retained in accordance with our data retention policy
        (6 months for unsuccessful applications, duration of employment + 6 years for successful applicants)
        in compliance with UK GDPR and the Data Protection Act 2018. Our lawful basis for processing
        is legitimate interest under Article 6(1)(f).
      </p>
    </div>
    <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="font-size:12px;color:#9ca3af;margin:0;">
        ${SITE.name} &middot; ${SITE.address}
      </p>
    </div>
  </div>
</div>
</body>
</html>`;

  const text = `Dear ${params.refereeName},

${params.applicantName} has applied for the position of ${params.applicantRole} at ${SITE.name} and has named you as a referee.

Please complete the reference form at: ${formUrl}

This link will expire in 14 days. If you have any questions, contact us at ${SITE.email} or call ${SITE.phone}.

${SITE.name} · ${SITE.address}`;

  if (resend) {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.refereeEmail,
      subject,
      html,
      text,
    });
    if (error) {
      console.error("[Email] Reference request failed:", error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  } else {
    console.log("[Email] (No RESEND_API_KEY) Would send reference request to:", params.refereeEmail);
    console.log("[Email] Form URL:", formUrl);
  }
}

export async function sendReferenceReminderEmail(params: {
  refereeName: string;
  refereeEmail: string;
  applicantName: string;
  applicantRole: string;
  token: string;
  daysRemaining: number;
}) {
  const formUrl = `${getBaseUrl()}/references/${encodeURIComponent(params.token)}`;

  const subject = `Reminder: Reference Request — ${params.applicantName} (${SITE.name})`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f6f9;color:#1a2744;">
<div style="max-width:600px;margin:0 auto;padding:32px 16px;">
  <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1a2744,#2a3a5c);padding:32px;text-align:center;">
      <h1 style="color:white;margin:0;font-size:24px;">${SITE.name}</h1>
      <p style="color:#94a3b8;margin:8px 0 0;font-size:14px;">Reference Request Reminder</p>
    </div>
    <div style="padding:32px;">
      <p style="font-size:16px;line-height:1.6;">Dear ${params.refereeName},</p>
      <p style="font-size:15px;line-height:1.6;color:#374151;">
        This is a friendly reminder that we are still awaiting your reference for
        <strong>${params.applicantName}</strong>, who has applied for the role of
        <strong>${params.applicantRole}</strong> at ${SITE.name}.
      </p>
      <p style="font-size:15px;line-height:1.6;color:#374151;">
        The form link will expire in <strong>${params.daysRemaining} days</strong>.
        It takes approximately 5–10 minutes to complete.
      </p>
      <div style="text-align:center;margin:32px 0;">
        <a href="${formUrl}" style="display:inline-block;background:linear-gradient(135deg,#4f7cff,#3b66e0);color:white;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:600;font-size:16px;">
          Complete Reference Form
        </a>
      </div>
      <p style="font-size:13px;color:#6b7280;">
        Questions? Contact <a href="mailto:${SITE.email}" style="color:#4f7cff;">${SITE.email}</a> or call ${SITE.phone}.
      </p>
    </div>
    <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="font-size:12px;color:#9ca3af;margin:0;">${SITE.name} &middot; ${SITE.address}</p>
    </div>
  </div>
</div>
</body>
</html>`;

  if (resend) {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: params.refereeEmail,
      subject,
      html,
    });
  } else {
    console.log("[Email] (No RESEND_API_KEY) Would send reminder to:", params.refereeEmail);
  }
}

/**
 * Send shift notification email to staff member when a shift is assigned or updated
 */
export async function sendShiftNotificationEmail(params: {
  staffEmail: string;
  staffName: string;
  clientName: string;
  clientAddress: string;
  clientPostcode: string;
  visitDate: string;
  startTime: string;
  endTime: string;
  visitType: string;
  notes?: string;
  eventType: "assigned" | "updated" | "cancelled";
}) {
  // Format date nicely
  const dateObj = new Date(params.visitDate + "T00:00:00");
  const dateStr = dateObj.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // Determine email subject and message
  let subject = "";
  let actionText = "";
  let actionColor = "#4f7cff";

  if (params.eventType === "assigned") {
    subject = `New Shift Assigned — ${params.clientName} on ${dateStr} (${SITE.name})`;
    actionText = "A new shift has been assigned to you ";
    actionColor = "#10b981"; // green
  } else if (params.eventType === "updated") {
    subject = `Shift Updated — ${params.clientName} on ${dateStr} (${SITE.name})`;
    actionText = "One of your shifts has been updated. ";
    actionColor = "#f59e0b"; // amber
  } else {
    subject = `Shift Cancelled — ${params.clientName} on ${dateStr} (${SITE.name})`;
    actionText = "One of your shifts has been cancelled. ";
    actionColor = "#ef4444"; // red
  }

  const visitTypeLabel = params.visitType
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f6f9;color:#1a2744;">
<div style="max-width:600px;margin:0 auto;padding:32px 16px;">
  <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1a2744,#2a3a5c);padding:32px;text-align:center;">
      <h1 style="color:white;margin:0;font-size:24px;">${SITE.name}</h1>
      <p style="color:#94a3b8;margin:8px 0 0;font-size:14px;">Shift Notification</p>
    </div>
    <div style="padding:32px;">
      <p style="font-size:16px;line-height:1.6;">Dear ${params.staffName},</p>
      <p style="font-size:15px;line-height:1.6;color:#374151;">
        ${actionText}
      </p>
      
      <div style="background:#f0f9ff;border-left:4px solid ${actionColor};padding:20px;margin:24px 0;border-radius:8px;">
        <div style="font-size:14px;color:#1a2744;line-height:1.8;">
          <p style="margin:0 0 12px;"><strong>Date:</strong> ${dateStr}</p>
          <p style="margin:0 0 12px;"><strong>Time:</strong> ${params.startTime} – ${params.endTime}</p>
          <p style="margin:0 0 12px;"><strong>Client:</strong> ${params.clientName}</p>
          <p style="margin:0 0 12px;"><strong>Address:</strong> ${params.clientAddress}, ${params.clientPostcode}</p>
          <p style="margin:0;"><strong>Service Type:</strong> ${visitTypeLabel}</p>
          ${params.notes ? `<p style="margin:12px 0 0;"><strong>Notes:</strong> ${params.notes}</p>` : ""}
        </div>
      </div>

      <p style="font-size:15px;line-height:1.6;color:#374151;">
        Please log in to your staff portal to view the full details and confirm your availability.
      </p>
      
      <div style="text-align:center;margin:32px 0;">
        <a href="${getBaseUrl()}/staff/schedule" style="display:inline-block;background:linear-gradient(135deg,${actionColor},${actionColor}dd);color:white;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:600;font-size:16px;">
          View in Staff Portal
        </a>
      </div>

      <p style="font-size:13px;color:#6b7280;line-height:1.5;">
        If you have any questions about this shift, please contact us at
        <a href="mailto:${SITE.email}" style="color:#4f7cff;">${SITE.email}</a> or call ${SITE.phone}.
      </p>
    </div>
    <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="font-size:12px;color:#9ca3af;margin:0;">
        ${SITE.name} &middot; ${SITE.address}
      </p>
    </div>
  </div>
</div>
</body>
</html>`;

  const text = `Dear ${params.staffName},

${actionText}

Shift Details:
- Date: ${dateStr}
- Time: ${params.startTime} – ${params.endTime}
- Client: ${params.clientName}
- Address: ${params.clientAddress}, ${params.clientPostcode}
- Service Type: ${visitTypeLabel}
${params.notes ? `- Notes: ${params.notes}` : ""}

Please log in to your staff portal to view the full details and confirm your availability:
${getBaseUrl()}/staff/schedule

If you have any questions, contact us at ${SITE.email} or call ${SITE.phone}.

${SITE.name} · ${SITE.address}`;

  if (resend) {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.staffEmail,
      subject,
      html,
      text,
    });
    if (error) {
      console.error("[Email] Shift notification failed:", error);
    }
  } else {
    console.log(`[Email] (No RESEND_API_KEY) Would send shift ${params.eventType} notification to:`, params.staffEmail);
    console.log("[Email] Details:", { ...params });
  }
}
