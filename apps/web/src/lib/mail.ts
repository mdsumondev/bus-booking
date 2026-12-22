import { getAuthFeatures } from "@/lib/auth-features";

type SendMailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

function getBaseUrl(): string {
  return process.env.BETTER_AUTH_URL || "http://localhost:3000";
}

function emailShell(title: string, body: string, link: string, action: string) {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f7f7f4;font-family:Arial,Helvetica,sans-serif;color:#18211d;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e6eae7;border-radius:16px;padding:32px;">
      <tr>
        <td>
          <p style="margin:0 0 20px;font-size:18px;font-weight:700;color:#1f5f4f;">BusTicket · Bangladesh</p>
          <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;">${title}</h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#5c6662;">${body}</p>
          <a href="${link}" style="display:inline-block;background:#1f5f4f;color:#ffffff;text-decoration:none;border-radius:999px;padding:12px 24px;font-size:14px;font-weight:600;">${action}</a>
          <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#8a938e;">If the button does not work, copy this link into your browser:<br /><a href="${link}" style="color:#1f5f4f;">${link}</a></p>
          <p style="margin:16px 0 0;font-size:12px;color:#8a938e;">This link expires in 1 hour. If you did not request this, you can ignore this email.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendMail({ to, subject, html, text }: SendMailInput) {
  const { mailEnabled } = getAuthFeatures();
  if (!mailEnabled) {
    console.warn(
      "Email delivery skipped: set RESEND_API_KEY and EMAIL_FROM in apps/web/.env.local.",
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [to],
      subject,
      html,
      text,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    console.error("Resend email request failed with status", response.status);
    throw new Error("Could not send email right now. Please try again later.");
  }
}

export async function sendVerificationMail(to: string, token: string) {
  const link = `${getBaseUrl()}/verify-email?token=${encodeURIComponent(token)}`;
  await sendMail({
    to,
    subject: "Verify your BusTicket email",
    html: emailShell(
      "Verify your email",
      "Confirm your email address to secure your BusTicket account and unlock booking updates.",
      link,
      "Verify email",
    ),
    text: `Verify your BusTicket email by opening this link: ${link}\n\nThis link expires in 1 hour. If you did not request this, ignore this email.`,
  });
}

export async function sendPasswordResetMail(to: string, token: string) {
  const link = `${getBaseUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  await sendMail({
    to,
    subject: "Reset your BusTicket password",
    html: emailShell(
      "Reset your password",
      "We received a request to reset your BusTicket password. Choose a new password using the link below.",
      link,
      "Reset password",
    ),
    text: `Reset your BusTicket password by opening this link: ${link}\n\nThis link expires in 1 hour. If you did not request this, ignore this email.`,
  });
}
