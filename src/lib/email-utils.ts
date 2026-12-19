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

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export function createTransporter() {
  const port = parseInt(process.env.SMTP_PORT || "465", 10);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendMailSafe(mailOptions: {
  from: string;
  to: string | undefined;
  replyTo?: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    console.warn("[SMTP] Skipped email (SMTP_USER/SMTP_PASS not set):", mailOptions.subject);
    return { sent: false, skipped: true, error: "SMTP credentials are not configured in .env.local" };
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

export function getAdminOrderHtml(order: OrderEmailData): string {
  const discountRow =
    order.discountAmount && order.discountAmount > 0
      ? `<tr>
           <td style="padding:8px 0;color:#475569;">Multi-Qty Discount (${escapeHtml(order.discountPercent)}%):</td>
           <td style="padding:8px 0;text-align:right;color:#15803d;font-weight:600;">-₹${escapeHtml(order.discountAmount)}</td>
         </tr>`
      : "";

  return `
    <div style="font-family:Arial,sans-serif;color:#1e293b;max-width:620px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#0b8f2e,#112233);padding:22px;text-align:center;">
        <h1 style="color:#ffffff;margin:0;font-size:22px;">GENMED® First-Aid Kit — New Order</h1>
        <p style="color:#dcfce7;margin:6px 0 0;font-weight:bold;font-size:14px;">Order ID: ${escapeHtml(order.orderId)}</p>
      </div>
      <div style="padding:24px;background:#ffffff;">
        <h2 style="color:#0b8f2e;border-bottom:2px solid #eaf7ee;padding-bottom:6px;margin-top:0;font-size:16px;">Customer Details</h2>
        <p style="margin:6px 0;"><strong>Name:</strong> ${escapeHtml(order.name)}</p>
        <p style="margin:6px 0;"><strong>Mobile:</strong> ${escapeHtml(order.mobile)}</p>
        <p style="margin:6px 0;"><strong>Email:</strong> ${escapeHtml(order.email)}</p>
        <p style="margin:6px 0;"><strong>Address:</strong> ${escapeHtml(order.address)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)} - ${escapeHtml(order.pincode)}</p>

        <h2 style="color:#0b8f2e;border-bottom:2px solid #eaf7ee;padding-bottom:6px;margin-top:24px;font-size:16px;">Order Summary</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:8px 0;color:#475569;">Product:</td>
            <td style="padding:8px 0;text-align:right;font-weight:600;">${escapeHtml(PRODUCT.name)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#475569;">Quantity:</td>
            <td style="padding:8px 0;text-align:right;font-weight:700;">${escapeHtml(order.qty)} Kit(s)</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#475569;">Payment Method:</td>
            <td style="padding:8px 0;text-align:right;font-weight:600;">${escapeHtml(order.payment)}</td>
          </tr>
          ${order.paymentId ? `<tr><td style="padding:8px 0;color:#475569;">Payment ID:</td><td style="padding:8px 0;text-align:right;font-family:monospace;">${escapeHtml(order.paymentId)}</td></tr>` : ""}
          ${order.subtotal ? `<tr><td style="padding:8px 0;color:#475569;">Subtotal:</td><td style="padding:8px 0;text-align:right;">₹${escapeHtml(order.subtotal)}</td></tr>` : ""}
          ${discountRow}
          <tr style="border-top:2px solid #e2e8f0;">
            <td style="padding:12px 0;font-weight:700;font-size:16px;">Total Amount:</td>
            <td style="padding:12px 0;text-align:right;font-weight:800;font-size:20px;color:#d61f26;">₹${escapeHtml(order.total)}</td>
          </tr>
        </table>
      </div>
      <div style="background:#f8fafc;padding:14px;text-align:center;color:#64748b;font-size:12px;">
        Automated notification from ${escapeHtml(PRODUCT.name)} Storefront.
      </div>
    </div>
  `;
}

export function getCustomerOrderHtml(order: OrderEmailData): string {
  const discountRow =
    order.discountAmount && order.discountAmount > 0
      ? `<tr>
           <td style="padding:8px 0;color:#64748b;">Multi-Qty Savings (${escapeHtml(order.discountPercent)}%):</td>
           <td style="padding:8px 0;text-align:right;color:#15803d;font-weight:600;">-₹${escapeHtml(order.discountAmount)}</td>
         </tr>`
      : "";

  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#0b8f2e,#112233);padding:34px 20px;text-align:center;">
        <div style="font-size:36px;margin-bottom:8px;">✓</div>
        <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:800;letter-spacing:0.5px;">ORDER CONFIRMED</h1>
        <p style="color:#dcfce7;margin:8px 0 0;font-weight:600;">Thank you for choosing ${escapeHtml(PRODUCT.name)}</p>
      </div>
      <div style="padding:28px;background:#ffffff;">
        <p style="font-size:16px;line-height:1.6;color:#334155;">Hi <strong>${escapeHtml(order.name)}</strong>,</p>
        <p style="font-size:15px;line-height:1.6;color:#475569;">We have received your order and GENMED Shoppes Pvt. Ltd. is preparing your First-Aid Kit(s) for dispatch.</p>
        <div style="margin:24px 0;padding:18px;background:#eaf7ee;border-radius:12px;border:1px solid #bbf7d0;">
          <h3 style="margin:0 0 12px;color:#112233;font-size:16px;">Order Summary</h3>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr>
              <td style="padding:7px 0;color:#64748b;">Order ID:</td>
              <td style="padding:7px 0;text-align:right;font-weight:700;color:#0b8f2e;">${escapeHtml(order.orderId)}</td>
            </tr>
            <tr>
              <td style="padding:7px 0;color:#64748b;">Item:</td>
              <td style="padding:7px 0;text-align:right;font-weight:600;">${escapeHtml(PRODUCT.name)}</td>
            </tr>
            <tr>
              <td style="padding:7px 0;color:#64748b;">Quantity:</td>
              <td style="padding:7px 0;text-align:right;font-weight:600;">${escapeHtml(order.qty)} Kit(s)</td>
            </tr>
            <tr>
              <td style="padding:7px 0;color:#64748b;">Payment:</td>
              <td style="padding:7px 0;text-align:right;font-weight:600;">${escapeHtml(order.payment)}</td>
            </tr>
            ${discountRow}
            <tr style="border-top:1px solid #bbf7d0;">
              <td style="padding:12px 0;font-weight:700;color:#112233;">Total Amount:</td>
              <td style="padding:12px 0;text-align:right;font-weight:800;color:#d61f26;font-size:20px;">₹${escapeHtml(order.total)}</td>
            </tr>
          </table>
        </div>
        <p style="font-size:14px;color:#334155;margin:16px 0 4px;"><strong>Delivery Address:</strong></p>
        <p style="font-size:14px;color:#475569;margin:0 0 20px;">${escapeHtml(order.address)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)} - ${escapeHtml(order.pincode)}</p>
        <div style="text-align:center;background:#f8fafc;padding:14px;border-radius:10px;">
          <div style="font-size:13px;color:#64748b;">🚚 Expected Delivery</div>
          <div style="font-size:17px;font-weight:700;color:#0f766e;margin-top:2px;">${escapeHtml(PRODUCT.deliveryTimeline)}</div>
        </div>
        <div style="text-align:center;margin-top:22px;padding:16px;background:#f4f9fb;border-radius:10px;border:1px solid #d7e6ec;">
          <p style="margin:0 0 10px;font-size:13px;color:#112233;font-weight:700;">Thank you for choosing GENMED! Share your feedback:</p>
          <p style="margin:0 0 10px;">
            <a href="${PRODUCT.googleReviewUrl}" target="_blank" style="display:inline-block;padding:8px 14px;background:#0b8f2e;color:#ffffff;text-decoration:none;border-radius:6px;font-size:12px;font-weight:700;">⭐ Leave a Google 5★ Review</a>
          </p>
          <p style="margin:0;font-size:12px;color:#475569;">
            Follow us:
            <a href="${PRODUCT.instagramUrl}" target="_blank" style="color:#be185d;font-weight:700;text-decoration:none;">Instagram</a>
            &nbsp;|&nbsp;
            <a href="${PRODUCT.facebookUrl}" target="_blank" style="color:#1d4ed8;font-weight:700;text-decoration:none;">Facebook</a>
          </p>
        </div>
        <p style="font-size:13px;color:#64748b;text-align:center;margin-top:18px;">
          Need help? Reply to this email or WhatsApp us at <strong>${escapeHtml(PRODUCT.supportPhone)}</strong>
        </p>
      </div>
      <div style="background:#0f172a;padding:16px;text-align:center;">
        <p style="color:#94a3b8;margin:0;font-size:12px;">&copy; ${new Date().getFullYear()} ${escapeHtml(PRODUCT.businessName)}. All rights reserved.</p>
      </div>
    </div>
  `;
}

export function getAdminBulkHtml(data: BulkInquiryEmailData): string {
  return `
    <div style="font-family:Arial,sans-serif;color:#1e293b;max-width:620px;margin:0 auto;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#0f766e,#115e59);padding:22px;text-align:center;">
        <h1 style="color:#ffffff;margin:0;font-size:22px;">🏢 New Bulk Order Inquiry</h1>
        <p style="color:#ccfbf1;margin:6px 0 0;font-weight:bold;font-size:14px;">Ref: ${escapeHtml(data.inquiryId)} | Qty: ${escapeHtml(data.qty)} Kits</p>
      </div>
      <div style="padding:24px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:7px 0;color:#475569;width:160px;"><strong>Organization:</strong></td><td style="padding:7px 0;">${escapeHtml(data.companyName)}</td></tr>
          <tr><td style="padding:7px 0;color:#475569;"><strong>Type:</strong></td><td style="padding:7px 0;">${escapeHtml(data.organizationType)}</td></tr>
          <tr><td style="padding:7px 0;color:#475569;"><strong>Quantity Needed:</strong></td><td style="padding:7px 0;font-weight:800;color:#0f766e;font-size:16px;">${escapeHtml(data.qty)} Kits</td></tr>
          <tr><td style="padding:7px 0;color:#475569;"><strong>Contact Person:</strong></td><td style="padding:7px 0;">${escapeHtml(data.contactName)}</td></tr>
          <tr><td style="padding:7px 0;color:#475569;"><strong>Mobile:</strong></td><td style="padding:7px 0;">${escapeHtml(data.mobile)}</td></tr>
          <tr><td style="padding:7px 0;color:#475569;"><strong>Email:</strong></td><td style="padding:7px 0;">${escapeHtml(data.email)}</td></tr>
          <tr><td style="padding:7px 0;color:#475569;"><strong>Delivery Location:</strong></td><td style="padding:7px 0;">${escapeHtml(data.city)}, ${escapeHtml(data.state)}</td></tr>
          ${data.gstNumber ? `<tr><td style="padding:7px 0;color:#475569;"><strong>GST Number:</strong></td><td style="padding:7px 0;">${escapeHtml(data.gstNumber)}</td></tr>` : ""}
          ${data.requiredBy ? `<tr><td style="padding:7px 0;color:#475569;"><strong>Required By:</strong></td><td style="padding:7px 0;">${escapeHtml(data.requiredBy)}</td></tr>` : ""}
        </table>
        ${data.notes ? `<div style="margin-top:16px;padding:12px;background:#f8fafc;border-left:4px solid #0f766e;border-radius:4px;"><strong>Requirements / Notes:</strong><p style="margin:6px 0 0;color:#334155;">${escapeHtml(data.notes)}</p></div>` : ""}
      </div>
      <div style="background:#f1f5f9;padding:12px;text-align:center;color:#64748b;font-size:12px;">
        Reply directly to this email to send quotation to ${escapeHtml(data.contactName)}.
      </div>
    </div>
  `;
}

export function getCustomerBulkHtml(data: BulkInquiryEmailData): string {
  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#0f766e,#0d9488);padding:32px 20px;text-align:center;">
        <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:800;">Bulk Inquiry Received</h1>
        <p style="color:#ccfbf1;margin:8px 0 0;font-size:14px;">Reference ID: ${escapeHtml(data.inquiryId)}</p>
      </div>
      <div style="padding:26px;background:#ffffff;">
        <p style="font-size:15px;color:#334155;">Hi <strong>${escapeHtml(data.contactName)}</strong>,</p>
        <p style="font-size:15px;color:#475569;line-height:1.6;">
          Thank you for reaching out on behalf of <strong>${escapeHtml(data.companyName)}</strong>. Our B2B sales team has received your inquiry for <strong>${escapeHtml(data.qty)} ${escapeHtml(PRODUCT.name)}</strong> units and will share a custom GST quotation within <strong>2 business hours</strong>.
        </p>
        <div style="margin:20px 0;padding:16px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;font-size:14px;">
          <p style="margin:4px 0;"><strong>Organization:</strong> ${escapeHtml(data.companyName)} (${escapeHtml(data.organizationType)})</p>
          <p style="margin:4px 0;"><strong>Quantity:</strong> ${escapeHtml(data.qty)} Kits</p>
          <p style="margin:4px 0;"><strong>Delivery Location:</strong> ${escapeHtml(data.city)}, ${escapeHtml(data.state)}</p>
          ${data.requiredBy ? `<p style="margin:4px 0;"><strong>Target Date:</strong> ${escapeHtml(data.requiredBy)}</p>` : ""}
        </div>
        <p style="font-size:13px;color:#64748b;text-align:center;">
          Urgent requirement? Call or WhatsApp us directly at <strong>${escapeHtml(PRODUCT.supportPhone)}</strong>
        </p>
      </div>
      <div style="background:#0f172a;padding:14px;text-align:center;color:#94a3b8;font-size:12px;">
        &copy; ${new Date().getFullYear()} ${escapeHtml(PRODUCT.businessName)}
      </div>
    </div>
  `;
}
