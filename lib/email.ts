/**
 * Email service using Resend for sending reference requests and reminders.
 * Falls back to console logging when RESEND_API_KEY is not configured.
 */
import { Resend } from "resend";
import { SITE } from "./constants";
import { prisma } from "./prisma";
import { generateOfferedTemplate } from "./email-templates";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = process.env.EMAIL_FROM || `${SITE.name} <noreply@carebusiness.com>`;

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
      console.error("[Email] Reference request delivery failed");
      throw new Error("Reference request delivery failed");
    }
  } else {
    console.info("[Email] Reference request delivery skipped: provider is not configured");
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
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.refereeEmail,
      subject,
      html,
    });
    if (error) {
      console.error("[Email] Reference reminder delivery failed");
      throw new Error("Reference reminder delivery failed");
    }
  } else {
    console.info("[Email] Reference reminder delivery skipped: provider is not configured");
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
      console.error("[Email] Shift notification failed");
    }
  } else {
    console.log(`[Email] (No RESEND_API_KEY) Shift ${params.eventType} notification skipped`);
  }
}

/**
 * Send notification email to the business when a contact form enquiry is submitted.
 */
export async function sendContactNotificationEmail(params: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  type: string;
  message: string;
}) {
  const NOTIFY_EMAIL = process.env.EMAIL_NOTIFICATIONS_TO || process.env.CONTACT_NOTIFY_EMAIL || SITE.email;

  const subject = `New Enquiry: ${params.type} — ${params.firstName} ${params.lastName}`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f6f9;color:#1a2744;">
<div style="max-width:600px;margin:0 auto;padding:32px 16px;">
  <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1a2744,#2a3a5c);padding:32px;text-align:center;">
      <h1 style="color:white;margin:0;font-size:24px;">${SITE.name}</h1>
      <p style="color:#94a3b8;margin:8px 0 0;font-size:14px;">New Website Enquiry</p>
    </div>
    <div style="padding:32px;">
      <p style="font-size:16px;line-height:1.6;margin-bottom:8px;"><strong>Type:</strong> ${params.type}</p>

      <div style="background:#f0f9ff;border-left:4px solid #4f7cff;padding:20px;margin:16px 0;border-radius:8px;">
        <p style="margin:0 0 8px;font-size:14px;"><strong>Name:</strong> ${params.firstName} ${params.lastName}</p>
        <p style="margin:0 0 8px;font-size:14px;"><strong>Email:</strong> <a href="mailto:${params.email}" style="color:#4f7cff;">${params.email}</a></p>
        ${params.phone ? `<p style="margin:0 0 8px;font-size:14px;"><strong>Phone:</strong> <a href="tel:${params.phone}" style="color:#4f7cff;">${params.phone}</a></p>` : ""}
      </div>

      <p style="font-size:14px;font-weight:600;margin:16px 0 8px;">Message:</p>
      <div style="background:#f9fafb;padding:16px;border-radius:8px;border:1px solid #e5e7eb;">
        <p style="font-size:15px;line-height:1.6;color:#374151;margin:0;white-space:pre-wrap;">${params.message}</p>
      </div>

      <div style="text-align:center;margin:32px 0;">
        <a href="mailto:${params.email}?subject=Re: Your enquiry to ${SITE.name}" style="display:inline-block;background:linear-gradient(135deg,#4f7cff,#3b66e0);color:white;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:600;font-size:16px;">
          Reply to ${params.firstName}
        </a>
      </div>
    </div>
    <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="font-size:12px;color:#9ca3af;margin:0;">${SITE.name} &middot; ${SITE.address}</p>
    </div>
  </div>
</div>
</body>
</html>`;

  const text = `New Website Enquiry

Type: ${params.type}
Name: ${params.firstName} ${params.lastName}
Email: ${params.email}
${params.phone ? `Phone: ${params.phone}` : ""}

Message:
${params.message}

---
${SITE.name} · ${SITE.address}`;

  if (resend) {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: NOTIFY_EMAIL,
      replyTo: params.email,
      subject,
      html,
      text,
    });
    if (error) {
      console.error("[Email] Contact notification failed:", error);
    }
  } else {
    console.log("[Email] (No RESEND_API_KEY) Would send contact notification to:", NOTIFY_EMAIL);
  }
}

/**
 * Send confirmation email to job applicants after they submit an application.
 */
export async function sendApplicationConfirmationEmail(params: {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}) {
  const subject = `Application Received — ${params.role} (${SITE.name})`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f6f9;color:#1a2744;">
<div style="max-width:600px;margin:0 auto;padding:32px 16px;">
  <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1a2744,#2a3a5c);padding:32px;text-align:center;">
      <h1 style="color:white;margin:0;font-size:24px;">${SITE.name}</h1>
      <p style="color:#94a3b8;margin:8px 0 0;font-size:14px;">Application Confirmation</p>
    </div>
    <div style="padding:32px;">
      <p style="font-size:16px;line-height:1.6;">Dear ${params.firstName},</p>
      <p style="font-size:15px;line-height:1.6;color:#374151;">
        Thank you for your application for the position of <strong>${params.role}</strong>
        at ${SITE.name}. We have received your application and it is currently being reviewed.
      </p>

      <div style="background:#f0fdf4;border-left:4px solid #10b981;padding:20px;margin:24px 0;border-radius:8px;">
        <p style="margin:0;font-size:15px;color:#065f46;font-weight:600;">What happens next?</p>
        <ul style="margin:12px 0 0;padding-left:20px;font-size:14px;color:#374151;line-height:1.8;">
          <li>Our recruitment team will review your application</li>
          <li>If shortlisted, we will contact you to arrange an interview</li>
          <li>We aim to respond to all applicants within 10 working days</li>
        </ul>
      </div>

      <p style="font-size:15px;line-height:1.6;color:#374151;">
        If you have any questions in the meantime, please don't hesitate to contact us.
      </p>

      <p style="font-size:13px;color:#6b7280;line-height:1.5;margin-top:24px;">
        Contact: <a href="mailto:${SITE.email}" style="color:#4f7cff;">${SITE.email}</a> |
        <a href="tel:${SITE.phone}" style="color:#4f7cff;">${SITE.phone}</a>
      </p>
    </div>
    <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="font-size:12px;color:#9ca3af;margin:0;">${SITE.name} &middot; ${SITE.address}</p>
    </div>
  </div>
</div>
</body>
</html>`;

  const text = `Dear ${params.firstName},

Thank you for your application for the position of ${params.role} at ${SITE.name}. We have received your application and it is currently being reviewed.

What happens next?
- Our recruitment team will review your application
- If shortlisted, we will contact you to arrange an interview
- We aim to respond to all applicants within 10 working days

If you have questions, contact us at ${SITE.email} or call ${SITE.phone}.

${SITE.name} · ${SITE.address}`;

  if (resend) {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.email,
      subject,
      html,
      text,
    });
    if (error) {
      console.error("[Email] Application confirmation failed:", error);
    }
  } else {
    console.log("[Email] (No RESEND_API_KEY) Application confirmation skipped");
  }
}

/**
 * Enqueue an email into the database Outbox for robust background processing.
 */
export async function enqueueEmail(params: {
  toEmail: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
  icsAttachment?: string;
}) {
  try {
    await prisma.emailOutbox.create({
      data: {
        toEmail: params.toEmail,
        subject: params.subject,
        htmlBody: params.htmlBody,
        textBody: params.textBody,
        icsAttachment: params.icsAttachment,
        status: "PENDING"
      }
    });
    console.log(`[EmailOutbox] Enqueued email to ${params.toEmail}: "${params.subject}"`);
    
    // Trigger immediate outbox processing synchronously so serverless functions send before termination
    try {
      await processOutbox();
    } catch (err) {
      console.error("[EmailOutbox] Immediate outbox processing failed:", err);
    }
  } catch (error) {
    console.error("[EmailOutbox] Failed to enqueue email", error);
  }
}

/**
 * Send job offer email to applicant with magic acceptance link
 */
export async function sendJobOfferEmail(params: {
  applicantName: string;
  applicantEmail: string;
  role: string;
  offerLink: string;
}) {
  const tpl = generateOfferedTemplate(params.applicantName, params.role, params.offerLink);
  await enqueueEmail({
    toEmail: params.applicantEmail,
    subject: tpl.subject,
    htmlBody: tpl.html,
    textBody: tpl.text,
  });
}

/**
 * Process pending or failed emails in the outbox.
 */
export async function processOutbox(): Promise<{ success: boolean; processed: number; sent: number; failed: number }> {
  // Expire any stale pending outbox entries older than 24 hours
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await prisma.emailOutbox.updateMany({
    where: {
      status: "PENDING",
      createdAt: { lt: twentyFourHoursAgo }
    },
    data: {
      status: "FAILED",
      lastError: "Expired: email outbox entry older than 24 hours"
    }
  });

  const emails = await prisma.emailOutbox.findMany({
    where: {
      OR: [
        { status: "PENDING" },
        { status: "FAILED", retryCount: { lt: 3 }, createdAt: { gte: twentyFourHoursAgo } }
      ]
    },
    take: 20,
    orderBy: { createdAt: "asc" }
  });

  if (emails.length === 0) {
    return { success: true, processed: 0, sent: 0, failed: 0 };
  }

  let sentCount = 0;
  let failCount = 0;

  for (const email of emails) {
    try {
      if (resend) {
        const payload: any = {
          from: FROM_EMAIL,
          to: email.toEmail,
          subject: email.subject,
          html: email.htmlBody,
        };

        if (email.textBody) payload.text = email.textBody;
        
        if (email.icsAttachment) {
          payload.attachments = [
            {
              filename: "invite.ics",
              content: Buffer.from(email.icsAttachment).toString("base64"),
              contentType: "text/calendar",
            }
          ];
        }

        const { error } = await resend.emails.send(payload);
        if (error) {
          throw new Error(error.message);
        }
      } else {
        console.log(`[Mock Send] To: ${email.toEmail}, Subject: ${email.subject}`);
      }

      await prisma.emailOutbox.update({
        where: { id: email.id },
        data: { status: "SENT", sentAt: new Date(), lastError: null }
      });
      sentCount++;
    } catch (err: any) {
      console.error(`Failed to send email ${email.id}:`, err);
      const newRetryCount = email.retryCount + 1;
      await prisma.emailOutbox.update({
        where: { id: email.id },
        data: {
          status: newRetryCount >= 3 ? "FAILED" : "PENDING",
          retryCount: newRetryCount,
          lastError: err.message || "Unknown error"
        }
      });
      failCount++;
    }
  }

  return {
    success: true,
    processed: emails.length,
    sent: sentCount,
    failed: failCount
  };
}
