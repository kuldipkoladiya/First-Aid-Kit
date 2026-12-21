import nodemailer from "nodemailer";
import { PRODUCT } from "./product";

export interface OrderEmailData {
  orderId: string;
  paymentId?: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  qty: number;
  unitPrice?: number;
  subtotal?: number;
  discountPercent?: number;
  discountAmount?: number;
  total: number;
  payment: string;
  isResend?: boolean;
}

export interface BulkInquiryEmailData {
  inquiryId: string;
  companyName: string;
  organizationType: string;
  brandingOption?: string;
  contactName: string;
  mobile: string;
  email: string;
  qty: number;
  city: string;
  state: string;
  gstNumber?: string;
  requiredBy?: string;
  notes?: string;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatNowIst(): string {
  try {
    return new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return new Date().toUTCString();
  }
}

export function getSmtpUser(): string {
  return (process.env.SMTP_USER || process.env.SMTP_USERNAME || "").trim();
}

export function getSmtpPass(): string {
  const raw = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || "";
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim().toLowerCase();
  // Gmail App Passwords are often pasted with spaces (xxxx xxxx xxxx xxxx)
  return host.includes("gmail") ? raw.replace(/\s+/g, "") : raw.trim();
}

export function getAdminEmail(): string {
  const explicitAdmin = (process.env.ADMIN_EMAIL || "").trim();
  // Ignore placeholder addresses if accidentally left in env
  const safeExplicit =
    explicitAdmin && !explicitAdmin.endsWith("@firstaidkit.in") && !explicitAdmin.endsWith("@example.com")
      ? explicitAdmin
      : "";
  return safeExplicit || getSmtpUser() || (process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "").trim();
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "";
  const shown = local.slice(0, Math.min(3, local.length));
  return `${shown}***@${domain}`;
}

export function isSmtpConfigured(): boolean {
  return Boolean(getSmtpUser() && getSmtpPass());
}

export function createTransporter() {
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = parseInt((process.env.SMTP_PORT || "465").trim(), 10);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: getSmtpUser(),
      pass: getSmtpPass(),
    },
  });
}

export async function sendMailSafe(mailOptions: {
  from: string;
  to: string | undefined;
  replyTo?: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    console.warn(
      "[SMTP] Skipped email (SMTP_USER/SMTP_USERNAME or SMTP_PASS/SMTP_PASSWORD not set):",
      mailOptions.subject
    );
    return {
      sent: false,
      skipped: true,
      error: "SMTP credentials are not configured in .env.local",
    };
  }
  if (!mailOptions.to) {
    return { sent: false, skipped: true, error: "Recipient email is missing" };
  }
  const transporter = createTransporter();
  await transporter.sendMail({
    ...mailOptions,
    to: mailOptions.to,
  });
  return { sent: true };
}

function infoRow(label: string, valueHtml: string, border = true): string {
  return `
    <tr>
      <td style="padding:10px 0;font-size:13px;color:#64748b;width:38%;vertical-align:top;${border ? "border-bottom:1px solid #eef2f6;" : ""}">${escapeHtml(label)}</td>
      <td style="padding:10px 0;font-size:13px;color:#112233;font-weight:600;text-align:right;vertical-align:top;${border ? "border-bottom:1px solid #eef2f6;" : ""}">${valueHtml}</td>
    </tr>
  `;
}

function emailShell(params: {
  preheader: string;
  headerBg: string;
  accentColor: string;
  badgeText: string;
  title: string;
  subtitle: string;
  bodyHtml: string;
  footerHtml?: string;
}): string {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <title>${escapeHtml(params.title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#eef5f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#112233;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#eef5f8;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #d7e6ec;box-shadow:0 12px 32px rgba(17,34,51,0.08);">
            <!-- Top Accent Bar -->
            <tr>
              <td style="height:5px;background:${params.accentColor};font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <!-- Brand Header -->
            <tr>
              <td style="background:${params.headerBg};padding:26px 28px;text-align:left;">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                  <tr>
                    <td>
                      <div style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.16);color:#fef08a;font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;">
                        ${escapeHtml(params.badgeText)}
                      </div>
                      <h1 style="margin:10px 0 4px;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.3px;">
                        ${escapeHtml(params.title)}
                      </h1>
                      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.88);">
                        ${escapeHtml(params.subtitle)}
                      </p>
                    </td>
                    <td align="right" valign="top" style="width:126px;">
                      <div style="display:inline-block;background:#ffffff;padding:6px 10px;border-radius:10px;">
                        <img src="${(process.env.NEXT_PUBLIC_SITE_URL || "https://firstaidkit.genmed.in").replace(/\/$/, "")}/images/genmed-logo.png" alt="GENMED®" width="104" style="display:block;width:104px;height:auto;border:0;" />
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <!-- Body -->
            <tr>
              <td style="padding:26px 28px;">
                ${params.bodyHtml}
              </td>
            </tr>
            <!-- Footer -->
            <tr>
              <td style="background:#112233;padding:18px 28px;text-align:center;">
                ${
                  params.footerHtml ||
                  `<p style="margin:0 0 6px;font-size:12px;color:#e2e8f0;font-weight:600;">${escapeHtml(PRODUCT.businessName)} • ${escapeHtml(PRODUCT.certification)}</p>
                   <p style="margin:0;font-size:11px;color:#94a3b8;">${escapeHtml(PRODUCT.website)} &nbsp;|&nbsp; ${escapeHtml(PRODUCT.supportPhone)}</p>`
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
}

function socialLinksBlock(): string {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top:20px;background:#f4f9fb;border:1px solid #d7e6ec;border-radius:12px;">
      <tr>
        <td style="padding:16px 20px;text-align:center;">
          <p style="margin:0 0 10px;font-size:13px;color:#112233;font-weight:700;">Thank you for choosing GENMED®! Stay connected with us:</p>
          <a href="${PRODUCT.googleReviewUrl}" target="_blank" style="display:inline-block;margin:3px 4px;padding:8px 14px;background:#0b8f2e;color:#ffffff;text-decoration:none;border-radius:8px;font-size:12px;font-weight:700;">Leave Google 5★ Review</a>
          <a href="${PRODUCT.instagramUrl}" target="_blank" style="display:inline-block;margin:3px 4px;padding:8px 14px;background:#fdf2f8;border:1px solid #fbcfe8;color:#be185d;text-decoration:none;border-radius:8px;font-size:12px;font-weight:700;">Instagram</a>
          <a href="${PRODUCT.facebookUrl}" target="_blank" style="display:inline-block;margin:3px 4px;padding:8px 14px;background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;text-decoration:none;border-radius:8px;font-size:12px;font-weight:700;">Facebook</a>
        </td>
      </tr>
    </table>
  `;
}

export function getAdminOrderHtml(order: OrderEmailData): string {
  const cleanPhone = order.mobile.replace(/\D/g, "");
  const waHref = `https://wa.me/${cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone}`;
  const discountRow =
    order.discountAmount && order.discountAmount > 0
      ? infoRow(
          `Multi-Qty Discount (${order.discountPercent}%)`,
          `<span style="color:#0b8f2e;">−₹${escapeHtml(order.discountAmount)}</span>`
        )
      : "";

  const bodyHtml = `
    <!-- Quick Highlight Metrics -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;background:#f4f9fb;border:1px solid #d7e6ec;border-radius:12px;">
      <tr>
        <td style="padding:14px 16px;text-align:center;width:33%;border-right:1px solid #d7e6ec;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#64748b;font-weight:700;">Quantity</div>
          <div style="font-size:20px;font-weight:900;color:#112233;margin-top:2px;">${escapeHtml(order.qty)} Kit(s)</div>
        </td>
        <td style="padding:14px 16px;text-align:center;width:34%;border-right:1px solid #d7e6ec;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#64748b;font-weight:700;">Total Paid</div>
          <div style="font-size:22px;font-weight:900;color:#0b8f2e;margin-top:2px;">₹${escapeHtml(order.total)}</div>
        </td>
        <td style="padding:14px 16px;text-align:center;width:33%;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#64748b;font-weight:700;">Status</div>
          <div style="font-size:12px;font-weight:800;color:#0b8f2e;margin-top:6px;">VERIFIED</div>
        </td>
      </tr>
    </table>

    <!-- Customer Details -->
    <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#0b8f2e;">Customer &amp; Delivery Details</p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;">
      ${infoRow("Customer Name", escapeHtml(order.name))}
      ${infoRow("Mobile Number", `<a href="tel:+91${escapeHtml(cleanPhone)}" style="color:#0b8f2e;text-decoration:none;">${escapeHtml(order.mobile)}</a>`)}
      ${infoRow("Email Address", `<a href="mailto:${escapeHtml(order.email)}" style="color:#112233;text-decoration:none;">${escapeHtml(order.email)}</a>`)}
      ${infoRow("Delivery Address", `${escapeHtml(order.address)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)} - ${escapeHtml(order.pincode)}`, false)}
    </table>

    <!-- Order Breakdown -->
    <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#0b8f2e;">Order Summary</p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:22px;">
      ${infoRow("Order ID", `<span style="font-family:monospace;">${escapeHtml(order.orderId)}</span>`)}
      ${order.paymentId ? infoRow("Payment ID", `<span style="font-family:monospace;">${escapeHtml(order.paymentId)}</span>`) : ""}
      ${infoRow("Product", escapeHtml(PRODUCT.name))}
      ${infoRow("Payment Method", escapeHtml(order.payment))}
      ${order.subtotal ? infoRow("Subtotal", `₹${escapeHtml(order.subtotal)}`) : ""}
      ${discountRow}
      ${infoRow("Shipping", `<span style="color:#0b8f2e;">FREE</span>`)}
      <tr>
        <td style="padding:12px 0 0;font-size:15px;font-weight:800;color:#112233;">Total Amount</td>
        <td style="padding:12px 0 0;font-size:20px;font-weight:900;color:#d61f26;text-align:right;">₹${escapeHtml(order.total)}</td>
      </tr>
    </table>

    <!-- Quick Action Buttons -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
      <tr>
        <td align="center" style="padding-top:4px;">
          <a href="${waHref}" target="_blank" style="display:inline-block;margin:4px;padding:11px 18px;background:#0b8f2e;color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;">WhatsApp Customer</a>
          <a href="tel:+91${escapeHtml(cleanPhone)}" style="display:inline-block;margin:4px;padding:11px 18px;background:#112233;color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;">Call Customer</a>
        </td>
      </tr>
    </table>
    <p style="margin:14px 0 0;font-size:11px;color:#64748b;text-align:center;">
      <strong>Courier Label Attached:</strong> Print the attached A6 PDF (<span style="font-family:monospace;">GENMED_ShippingLabel_${escapeHtml(order.orderId)}.pdf</span>) and stick directly on parcel.
    </p>
    <p style="margin:6px 0 0;font-size:11px;color:#94a3b8;text-align:center;">Received on ${escapeHtml(formatNowIst())} IST</p>
  `;

  return emailShell({
    preheader: `New paid order ${order.orderId} from ${order.name} — ${order.qty} Kit(s) (₹${order.total})`,
    headerBg: "linear-gradient(135deg,#0b8f2e,#112233)",
    accentColor: "#d61f26",
    badgeText: order.isResend ? "Resent Order Alert" : "New Paid Order",
    title: `${order.qty} Kit(s) — ₹${order.total}`,
    subtitle: `Order ID: ${order.orderId} • ${order.name}`,
    bodyHtml,
  });
}

export function getCustomerOrderHtml(order: OrderEmailData): string {
  const supportWaHref = `https://wa.me/${PRODUCT.whatsappNumber}?text=${encodeURIComponent(
    `Hi GENMED Support, checking update for my Order ${order.orderId}`
  )}`;
  const discountRow =
    order.discountAmount && order.discountAmount > 0
      ? infoRow(
          `Multi-Qty Savings (${order.discountPercent}%)`,
          `<span style="color:#0b8f2e;">−₹${escapeHtml(order.discountAmount)}</span>`
        )
      : "";

  const bodyHtml = `
    <p style="margin:0 0 8px;font-size:15px;color:#112233;">Hi <strong>${escapeHtml(order.name)}</strong>,</p>
    <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;">
      We have received your order and payment! Our dispatch team at <strong>${escapeHtml(PRODUCT.businessName)}</strong> is packing your <strong>${escapeHtml(PRODUCT.name)}</strong> with care.
    </p>

    <!-- 3-Step Order Status Bar -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:18px;background:#f4f9fb;border:1px solid #d7e6ec;border-radius:12px;">
      <tr>
        <td style="padding:12px 8px;text-align:center;width:33%;border-right:1px solid #d7e6ec;">
          <div style="font-size:11px;font-weight:800;color:#0b8f2e;">✓ Order Received</div>
          <div style="font-size:10px;color:#64748b;margin-top:2px;">Payment Verified</div>
        </td>
        <td style="padding:12px 8px;text-align:center;width:34%;border-right:1px solid #d7e6ec;">
          <div style="font-size:11px;font-weight:800;color:#112233;">2. Dispatching</div>
          <div style="font-size:10px;color:#64748b;margin-top:2px;">Within 24 Hours</div>
        </td>
        <td style="padding:12px 8px;text-align:center;width:33%;">
          <div style="font-size:11px;font-weight:800;color:#112233;">3. Delivery</div>
          <div style="font-size:10px;color:#64748b;margin-top:2px;">3–5 Business Days</div>
        </td>
      </tr>
    </table>

    <!-- Order Summary Card -->
    <div style="margin:0 0 18px;padding:18px 20px;background:#eaf7ee;border:1px solid #bbf7d0;border-radius:12px;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#0b8f2e;">Order Summary</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        ${infoRow("Order ID", `<span style="font-family:monospace;color:#0b8f2e;">${escapeHtml(order.orderId)}</span>`)}
        ${order.paymentId ? infoRow("Payment ID", `<span style="font-family:monospace;">${escapeHtml(order.paymentId)}</span>`) : ""}
        ${infoRow("Product", escapeHtml(PRODUCT.name))}
        ${infoRow("Quantity", `${escapeHtml(order.qty)} Kit(s)`)}
        ${infoRow("Payment", escapeHtml(order.payment))}
        ${discountRow}
        ${infoRow("Shipping", `<span style="color:#0b8f2e;">FREE</span>`)}
        <tr>
          <td style="padding:12px 0 0;font-size:15px;font-weight:800;color:#112233;">Total Paid</td>
          <td style="padding:12px 0 0;font-size:20px;font-weight:900;color:#d61f26;text-align:right;">₹${escapeHtml(order.total)}</td>
        </tr>
      </table>
    </div>

    <!-- Attached Invoice Note -->
    <div style="margin:0 0 18px;padding:12px 16px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;font-size:12.5px;color:#92400e;">
      <strong>PDF Invoice Attached:</strong> Your official bill (<span style="font-family:monospace;">GENMED_FirstAidKit_${escapeHtml(order.orderId)}.pdf</span>) is attached to this email for your records.
    </div>

    <!-- Delivery Address -->
    <div style="margin:0 0 18px;padding:14px 18px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
      <p style="margin:0 0 4px;font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#64748b;">Delivery Address</p>
      <p style="margin:0;font-size:13px;line-height:1.5;color:#112233;font-weight:500;">${escapeHtml(order.address)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)} - ${escapeHtml(order.pincode)}</p>
      <p style="margin:6px 0 0;font-size:12px;color:#475569;"><strong>Mobile:</strong> +91 ${escapeHtml(order.mobile)}</p>
    </div>

    <!-- Expected Delivery + WhatsApp Support CTA -->
    <div style="text-align:center;padding:16px;background:#112233;border-radius:12px;color:#ffffff;">
      <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Expected Delivery</div>
      <div style="font-size:16px;font-weight:800;color:#4ade80;margin:3px 0 12px;">${escapeHtml(PRODUCT.deliveryTimeline)}</div>
      <a href="${supportWaHref}" target="_blank" style="display:inline-block;padding:9px 18px;background:#0b8f2e;color:#ffffff;text-decoration:none;border-radius:8px;font-size:12.5px;font-weight:700;">Track or Chat on WhatsApp</a>
    </div>

    ${socialLinksBlock()}
  `;

  return emailShell({
    preheader: `Order Received (${order.orderId}) — ${order.qty} × ${PRODUCT.name} (Invoice Attached)`,
    headerBg: "linear-gradient(135deg,#0b8f2e,#086320)",
    accentColor: "#d61f26",
    badgeText: "Order Received ✓",
    title: "Your Order Is Confirmed!",
    subtitle: `Order ID: ${order.orderId} • ${order.qty} Kit(s) • ₹${order.total}`,
    bodyHtml,
  });
}

export function getAdminBulkHtml(data: BulkInquiryEmailData): string {
  const cleanPhone = data.mobile.replace(/\D/g, "");
  const waHref = `https://wa.me/${cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone}?text=${encodeURIComponent(`Hi ${data.contactName}, thank you for your bulk inquiry (${data.inquiryId}) for ${data.qty} GENMED First-Aid Kits. Sharing your quotation shortly.`)}`;

  const bodyHtml = `
    <!-- Top Highlight Metrics -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;background:#eaf7ee;border:1px solid #bbf7d0;border-radius:12px;">
      <tr>
        <td style="padding:14px 12px;text-align:center;width:33%;border-right:1px solid #bbf7d0;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#0b8f2e;font-weight:800;">Quantity</div>
          <div style="font-size:22px;font-weight:900;color:#112233;margin-top:2px;">${escapeHtml(data.qty)} Kits</div>
        </td>
        <td style="padding:14px 12px;text-align:center;width:34%;border-right:1px solid #bbf7d0;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#0b8f2e;font-weight:800;">Branding</div>
          <div style="font-size:12px;font-weight:800;color:#112233;margin-top:6px;">${escapeHtml(data.brandingOption || "Standard GENMED®")}</div>
        </td>
        <td style="padding:14px 12px;text-align:center;width:33%;">
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#0b8f2e;font-weight:800;">Ref ID</div>
          <div style="font-size:13px;font-family:monospace;font-weight:800;color:#d61f26;margin-top:5px;">${escapeHtml(data.inquiryId)}</div>
        </td>
      </tr>
    </table>

    <!-- Organization Details -->
    <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#0b8f2e;">Organization &amp; Requirement</p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;">
      ${infoRow("Organization Name", escapeHtml(data.companyName))}
      ${infoRow("Organization Type", escapeHtml(data.organizationType))}
      ${infoRow("Branding Option", `<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#fef3c7;color:#92400e;font-size:12px;font-weight:700;">${escapeHtml(data.brandingOption || "Standard GENMED®")}</span>`)}
      ${infoRow("Quantity Needed", `${escapeHtml(data.qty)} Kits`)}
      ${infoRow("Delivery Location", `${escapeHtml(data.city)}, ${escapeHtml(data.state)}`, Boolean(data.gstNumber || data.requiredBy))}
      ${data.gstNumber ? infoRow("GSTIN", `<span style="font-family:monospace;">${escapeHtml(data.gstNumber)}</span>`, Boolean(data.requiredBy)) : ""}
      ${data.requiredBy ? infoRow("Target Delivery Date", escapeHtml(data.requiredBy), false) : ""}
    </table>

    <!-- Contact Person Details -->
    <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#0b8f2e;">Contact Person</p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;">
      ${infoRow("Name", escapeHtml(data.contactName))}
      ${infoRow("Mobile / WhatsApp", `<a href="tel:+91${escapeHtml(cleanPhone)}" style="color:#0b8f2e;text-decoration:none;">+91 ${escapeHtml(data.mobile)}</a>`)}
      ${infoRow("Email Address", `<a href="mailto:${escapeHtml(data.email)}" style="color:#1d4ed8;text-decoration:none;">${escapeHtml(data.email)}</a>`, false)}
    </table>

    ${
      data.notes
        ? `<div style="margin:0 0 22px;padding:14px 18px;background:#f8fafc;border-left:4px solid #0b8f2e;border-radius:8px;">
             <p style="margin:0 0 4px;font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#0b8f2e;">Additional Notes / Branding Details</p>
             <p style="margin:0;font-size:13px;line-height:1.5;color:#1e293b;">${escapeHtml(data.notes)}</p>
           </div>`
        : ""
    }

    <!-- One-Click Action Buttons -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
      <tr>
        <td align="center" style="padding-top:4px;">
          <a href="${waHref}" target="_blank" style="display:inline-block;margin:4px;padding:11px 18px;background:#0b8f2e;color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;">WhatsApp Buyer</a>
          <a href="mailto:${escapeHtml(data.email)}?subject=${encodeURIComponent(`GENMED Quotation — ${data.inquiryId} (${data.qty} Kits)`)}" style="display:inline-block;margin:4px;padding:11px 18px;background:#112233;color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;">Reply Quote Email</a>
          <a href="tel:+91${escapeHtml(cleanPhone)}" style="display:inline-block;margin:4px;padding:11px 18px;background:#d61f26;color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;">Call Now</a>
        </td>
      </tr>
    </table>
    <p style="margin:14px 0 0;font-size:11px;color:#94a3b8;text-align:center;">Inquiry submitted on ${escapeHtml(formatNowIst())} IST</p>
  `;

  return emailShell({
    preheader: `Bulk/Branding Inquiry ${data.inquiryId} from ${data.companyName} — ${data.qty} Kits (${data.brandingOption || "Standard"})`,
    headerBg: "linear-gradient(135deg,#112233,#0b8f2e)",
    accentColor: "#f59e0b",
    badgeText: "New Corporate & Branding Inquiry",
    title: `${data.companyName}`,
    subtitle: `${data.qty} Kits • ${data.city}, ${data.state} • Ref: ${data.inquiryId}`,
    bodyHtml,
  });
}

export function getCustomerBulkHtml(data: BulkInquiryEmailData): string {
  const bodyHtml = `
    <p style="margin:0 0 8px;font-size:15px;color:#112233;">Hi <strong>${escapeHtml(data.contactName)}</strong>,</p>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">
      Thank you for reaching out on behalf of <strong>${escapeHtml(data.companyName)}</strong>! Our B2B &amp; Custom Branding team has received your inquiry for <strong>${escapeHtml(data.qty)} ${escapeHtml(PRODUCT.name)}</strong> units and will send you a formal GST quotation within <strong>2 business hours</strong>.
    </p>

    <div style="margin:0 0 20px;padding:18px 20px;background:#eaf7ee;border:1px solid #bbf7d0;border-radius:12px;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#0b8f2e;">Inquiry Summary</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        ${infoRow("Reference ID", `<span style="font-family:monospace;color:#d61f26;">${escapeHtml(data.inquiryId)}</span>`)}
        ${infoRow("Organization", `${escapeHtml(data.companyName)} (${escapeHtml(data.organizationType)})`)}
        ${infoRow("Branding Option", escapeHtml(data.brandingOption || "Standard GENMED®"))}
        ${infoRow("Quantity Requested", `${escapeHtml(data.qty)} Kits`)}
        ${infoRow("Delivery Location", `${escapeHtml(data.city)}, ${escapeHtml(data.state)}`, Boolean(data.gstNumber || data.requiredBy))}
        ${data.gstNumber ? infoRow("GSTIN", `<span style="font-family:monospace;">${escapeHtml(data.gstNumber)}</span>`, Boolean(data.requiredBy)) : ""}
        ${data.requiredBy ? infoRow("Target Delivery Date", escapeHtml(data.requiredBy), false) : ""}
      </table>
    </div>

    <div style="text-align:center;padding:14px 16px;background:#112233;border-radius:10px;color:#ffffff;">
      <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;font-weight:700;">Urgent Requirement or Logo File?</div>
      <div style="font-size:14px;font-weight:700;color:#4ade80;margin-top:4px;">Call or WhatsApp us: ${escapeHtml(PRODUCT.supportPhone)}</div>
    </div>

    ${socialLinksBlock()}
  `;

  return emailShell({
    preheader: `Bulk Inquiry Received (${data.inquiryId}) — ${PRODUCT.name}`,
    headerBg: "linear-gradient(135deg,#0b8f2e,#112233)",
    accentColor: "#d61f26",
    badgeText: "Inquiry Received ✓",
    title: "We've Got Your Bulk Inquiry!",
    subtitle: `Reference ID: ${data.inquiryId} • ${data.qty} Kits`,
    bodyHtml,
  });
}
