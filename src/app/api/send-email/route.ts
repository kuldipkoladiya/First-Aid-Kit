import { NextResponse } from "next/server";
import { calculatePrice, generateOrderId, PRODUCT, type PaymentMethod } from "@/lib/product";
import {
  getAdminEmail,
  getAdminOrderHtml,
  getCustomerOrderHtml,
  getSmtpUser,
  sendMailSafe,
  type OrderEmailData,
} from "@/lib/email-utils";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const method: PaymentMethod =
      body.paymentMethod === "cod"
        ? "cod"
        : body.paymentMethod === "whatsapp"
        ? "whatsapp"
        : "upi";

    const pricing = calculatePrice(Number(body.qty || 1), method);
    const orderId = body.orderId || generateOrderId("FAK");

    const orderData: OrderEmailData = {
      orderId,
      paymentId: body.paymentId,
      name: String(body.name || "").trim(),
      mobile: String(body.mobile || "").trim(),
      email: String(body.email || "").trim(),
      address: String(body.address || "").trim(),
      city: String(body.city || "").trim(),
      state: String(body.state || "").trim(),
      pincode: String(body.pincode || "").trim(),
      qty: pricing.qty,
      unitPrice: pricing.unitPrice,
      subtotal: pricing.subtotal,
      discountPercent: pricing.discountPercent,
      discountAmount: pricing.discountAmount,
      total: pricing.grandTotal,
      payment:
        method === "cod"
          ? "Cash on Delivery (COD)"
          : method === "whatsapp"
          ? "WhatsApp Direct Order"
          : "Online / UPI (Prepaid)",
      isResend: Boolean(body.isResend),
    };

    if (!orderData.name || !orderData.mobile || !orderData.address) {
      return NextResponse.json(
        { success: false, error: "Name, mobile, and delivery address are required." },
        { status: 400 }
      );
    }

    const adminRes = await sendMailSafe({
      from: `"${PRODUCT.name} Orders" <${getSmtpUser()}>`,
      to: getAdminEmail(),
      replyTo: orderData.email || undefined,
      subject: `${orderData.isResend ? "[RESEND] " : ""}🚨 NEW ORDER [${orderData.payment}]: ${orderData.name} — ${orderData.qty} Kit(s)`,
      html: getAdminOrderHtml(orderData),
    });

    let customerRes: { sent: boolean; skipped?: boolean; error?: string } = {
      sent: false,
      skipped: true,
    };

    if (orderData.email) {
      customerRes = await sendMailSafe({
        from: `"${PRODUCT.name}" <${getSmtpUser()}>`,
        to: orderData.email,
        subject: `✅ Order Confirmed (${orderData.orderId}) — ${PRODUCT.name}`,
        html: getCustomerOrderHtml(orderData),
      });
    }

    return NextResponse.json({
      success: true,
      orderId,
      pricing,
      email: {
        admin: adminRes,
        customer: customerRes,
      },
    });
  } catch (error) {
    console.error("[Send Email Error]", error);
    const message = error instanceof Error ? error.message : "Failed to send email";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
