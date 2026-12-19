import { NextResponse } from "next/server";
import {
  createTransporter,
  getAdminEmail,
  getSmtpPass,
  getSmtpUser,
  isSmtpConfigured,
  maskEmail,
} from "@/lib/email-utils";

export async function GET() {
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = parseInt((process.env.SMTP_PORT || "465").trim(), 10);
  const smtpUser = getSmtpUser();
  const hasUser = Boolean(smtpUser);
  const hasPass = Boolean(getSmtpPass());
  const adminEmail = getAdminEmail();

  if (!isSmtpConfigured()) {
    return NextResponse.json({
      configured: false,
      host,
      port,
      hasUser,
      hasPass,
      smtpUserMasked: maskEmail(smtpUser),
      adminEmailMasked: maskEmail(adminEmail),
      hasAdminEmail: Boolean(adminEmail),
      smtpVerify: "skipped (missing SMTP_USER/SMTP_USERNAME or SMTP_PASS/SMTP_PASSWORD in Vercel)",
    });
  }

  try {
    const transporter = createTransporter();
    await transporter.verify();
    return NextResponse.json({
      configured: true,
      host,
      port,
      hasUser,
      hasPass,
      smtpUserMasked: maskEmail(smtpUser),
      adminEmailMasked: maskEmail(adminEmail),
      hasAdminEmail: Boolean(adminEmail),
      smtpVerify: "ok",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        configured: true,
        host,
        port,
        hasUser,
        hasPass,
        hasAdminEmail: Boolean(adminEmail),
        smtpVerify: "failed",
        error: message,
      },
      { status: 500 }
    );
  }
}
