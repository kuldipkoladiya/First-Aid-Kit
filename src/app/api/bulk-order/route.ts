import { NextResponse } from "next/server";
import { generateOrderId, PRODUCT } from "@/lib/product";
import {
  getAdminBulkHtml,
  getAdminEmail,
  getCustomerBulkHtml,
  getSmtpUser,
  sendMailSafe,
  type BulkInquiryEmailData,
} from "@/lib/email-utils";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const data: BulkInquiryEmailData = {
      inquiryId: generateOrderId("BLK"),
      companyName: String(body.companyName || "").trim(),
      organizationType: String(body.organizationType || "Corporate / Office").trim(),
      brandingOption: body.brandingOption ? String(body.brandingOption).trim() : "Standard GENMED®",
      contactName: String(body.contactName || "").trim(),
      mobile: String(body.mobile || "").trim(),
      email: String(body.email || "").trim(),
      qty: Number(body.qty || 0),
      city: String(body.city || "").trim(),
      state: String(body.state || "").trim(),
      gstNumber: body.gstNumber ? String(body.gstNumber).trim() : undefined,
      requiredBy: body.requiredBy ? String(body.requiredBy).trim() : undefined,
      notes: body.notes ? String(body.notes).trim() : undefined,
    };

    if (
      !data.companyName ||
      !data.contactName ||
      !/^[6-9]\d{9}$/.test(data.mobile) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      !Number.isFinite(data.qty) ||
      data.qty < PRODUCT.bulkThreshold
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `Please provide valid organization, contact details, email, 10-digit mobile, and minimum ${PRODUCT.bulkThreshold} kits.`,
        },
        { status: 400 }
      );
    }

    const [adminRes, customerRes] = await Promise.all([
      sendMailSafe({
        from: `"${PRODUCT.name} Bulk Desk" <${getSmtpUser()}>`,
        to: getAdminEmail(),
        replyTo: data.email,
        subject: `🏢 BULK INQUIRY (${data.qty} Kits): ${data.companyName} — ${data.inquiryId}`,
        html: getAdminBulkHtml(data),
      }),
      sendMailSafe({
        from: `"${PRODUCT.name} Bulk Desk" <${getSmtpUser()}>`,
        to: data.email,
        subject: `📩 Bulk Inquiry Received (${data.inquiryId}) — ${PRODUCT.name}`,
        html: getCustomerBulkHtml(data),
      }),
    ]);

    return NextResponse.json({
      success: true,
      inquiryId: data.inquiryId,
      email: {
        admin: adminRes,
        customer: customerRes,
      },
    });
  } catch (error) {
    console.error("[Bulk Order Error]", error);
    const message = error instanceof Error ? error.message : "Failed to submit bulk inquiry";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
