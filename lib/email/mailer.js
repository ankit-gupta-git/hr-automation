/**
 * Real Email Dispatch Service
 * Automatically picks the configured provider:
 *   1. Resend API (RESEND_API_KEY + EMAIL_FROM)
 *   2. SMTP / Gmail App Password via Nodemailer (SMTP_USER + SMTP_PASS)
 * Falls back cleanly to simulation metadata if no provider is configured.
 */

import nodemailer from "nodemailer";

export function getEmailProviderStatus() {
  const resendKey = process.env.RESEND_API_KEY || "";
  const smtpUser = process.env.SMTP_USER || "";
  const smtpPass = process.env.SMTP_PASS || "";
  const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  const hasResend =
    resendKey.startsWith("re_") && !resendKey.includes("your_resend");
  const hasSmtp =
    smtpUser.includes("@") &&
    smtpPass.trim().length >= 8 &&
    !smtpPass.includes("your_app_password");

  if (hasResend) {
    return {
      configured: true,
      provider: "resend",
      label: "Resend API",
      from: process.env.EMAIL_FROM || "HRMS Recruitment <onboarding@resend.dev>",
    };
  }

  if (hasSmtp) {
    return {
      configured: true,
      provider: "smtp",
      label: `SMTP (${smtpHost})`,
      from: process.env.EMAIL_FROM || `HRMS Recruitment <${smtpUser}>`,
      host: smtpHost,
      port: smtpPort,
      user: smtpUser,
      pass: smtpPass,
    };
  }

  return {
    configured: false,
    provider: "demo",
    label: "Simulated Sandbox",
    from: "noreply@hrms.local",
  };
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatEmailHtml(subject, body) {
  const paragraphs = escapeHtml(body)
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 14px 0;line-height:1.6;color:#1f2937;">${p.replace(/\n/g, "<br/>")}</p>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
      <div style="background:#090d16;padding:18px 24px;border-bottom:3px solid #2563eb;">
        <span style="color:#ffffff;font-weight:700;font-size:15px;letter-spacing:0.4px;">HRMS</span>
        <span style="color:#93c5fd;font-size:12px;margin-left:8px;">Talent Acquisition</span>
      </div>
      <div style="padding:24px;font-size:14px;">
        <h2 style="margin:0 0 18px 0;font-size:17px;color:#090d16;">${escapeHtml(subject)}</h2>
        ${paragraphs}
      </div>
      <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;">
        Sent via HRMS Recruitment Automation Platform
      </div>
    </div>
  </body>
</html>`;
}

export async function sendCandidateEmail({ to, subject, body }) {
  if (!to || !String(to).includes("@")) {
    throw new Error("Valid recipient email address is required.");
  }
  if (!subject || !body) {
    throw new Error("Email subject and body are required.");
  }

  const status = getEmailProviderStatus();
  const html = formatEmailHtml(subject, body);

  if (!status.configured) {
    return {
      sent: false,
      simulated: true,
      provider: "demo",
      messageId: `sim-${Date.now()}`,
      status: "Simulated Delivered",
      mode: "Demo Sandbox",
    };
  }

  if (status.provider === "resend") {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: status.from,
        to: [to],
        subject,
        html,
        text: body,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || `Resend failed with HTTP ${res.status}`);
    }

    return {
      sent: true,
      simulated: false,
      provider: "resend",
      messageId: data.id || `resend-${Date.now()}`,
      status: "Delivered",
      mode: "Live Email (Resend)",
    };
  }

  // Default: SMTP via Nodemailer (works immediately with Gmail App Password)
  const transporter = nodemailer.createTransport({
    host: status.host,
    port: status.port,
    secure: status.port === 465,
    auth: {
      user: status.user,
      pass: status.pass,
    },
  });

  const info = await transporter.sendMail({
    from: status.from,
    to,
    subject,
    text: body,
    html,
  });

  return {
    sent: true,
    simulated: false,
    provider: "smtp",
    messageId: info.messageId || `smtp-${Date.now()}`,
    status: "Delivered",
    mode: `Live Email (${status.host})`,
  };
}
