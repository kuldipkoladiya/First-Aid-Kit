import { NextResponse } from "next/server";
import crypto from "crypto";
import { calculatePrice, PRODUCT } from "@/lib/product";
import {
  getAdminEmail,
  getAdminOrderHtml,
  getCustomerOrderHtml,
  getSmtpUser,
  sendMailSafe,
} from "@/lib/email-utils";
import { getShippingLabelPdfBuffer } from "@/lib/shipping-label";
import { getReceiptPdfBuffer } from "@/lib/receipt";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();

    if (webhookSecret) {
      const signature = req.headers.get("x-razorpay-signature") || "";
      const expected = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

      const expectedBuf = Buffer.from(expected, "utf8");
      const receivedBuf = Buffer.from(signature, "utf8");

      if (
        expectedBuf.length !== receivedBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, receivedBuf)
      ) {
        return NextResponse.json({ success: false, error: "Invalid webhook signature" }, { status: 400 });
      }
    }

    const body = JSON.parse(rawBody);
    const event = body.event;

    if (event === "payment.captured" || event === "order.paid") {
      const payment = body?.payload?.payment?.entity;
      const notes = payment?.notes || {};

      if (notes.name && notes.email) {
        const orderData = {
          orderId: payment.order_id || payment.id,
          paymentId: payment.id,
          name: notes.name,
          mobile: notes.mobile || "",
          email: notes.email,
          address: notes.address || "",
          city: notes.city || "",
          state: notes.state || "",
          pincode: notes.pincode || "",
          qty: Number(notes.qty || 1),
          discountPercent: Number(notes.discountPercent || 0),
          discountAmount: Number(notes.discountAmount || 0),
          total: Number(notes.total || Math.round((payment.amount || 0) / 100)),
          payment: "Online / UPI (Webhook Verified)",
        };

        const pricing = calculatePrice(orderData.qty, "upi");
        let labelAttachment: Array<{ filename: string; content: Buffer; contentType: string }> = [];
        let invoiceAttachment: Array<{ filename: string; content: Buffer; contentType: string }> = [];
        const customerPayload = {
          name: orderData.name,
          mobile: orderData.mobile,
          email: orderData.email,
          address: orderData.address,
          city: orderData.city,
          state: orderData.state,
          pincode: orderData.pincode,
        };

        try {
          const buf = getShippingLabelPdfBuffer({
            orderId: orderData.orderId,
            paymentId: orderData.paymentId,
            paymentStatus: "PREPAID",
            customer: customerPayload,
            pricing,
          });
          labelAttachment = [
            {
              filename: `GENMED_ShippingLabel_${orderData.orderId}.pdf`,
              content: buf,
              contentType: "application/pdf",
            },
          ];
        } catch (labelErr) {
          console.warn("[Webhook Label PDF Error]", labelErr);
        }

        try {
          const invBuf = getReceiptPdfBuffer({
            orderId: orderData.orderId,
            paymentMethod: orderData.payment,
            paymentId: orderData.paymentId,
            customer: customerPayload,
            pricing,
          });
          invoiceAttachment = [
            {
              filename: `GENMED_FirstAidKit_${orderData.orderId}.pdf`,
              content: invBuf,
              contentType: "application/pdf",
            },
          ];
        } catch (invErr) {
          console.warn("[Webhook Invoice PDF Error]", invErr);
        }

        await Promise.allSettled([
          sendMailSafe({
            from: `"${PRODUCT.name} (Webhook)" <${getSmtpUser()}>`,
            to: getAdminEmail(),
            replyTo: orderData.email,
            subject: `🚨 [WEBHOOK] NEW ORDER: ${orderData.name} — ${orderData.qty} Kit(s)`,
            html: getAdminOrderHtml(orderData),
            attachments: labelAttachment,
          }),
          sendMailSafe({
            from: `"${PRODUCT.name}" <${getSmtpUser()}>`,
            to: orderData.email,
            subject: `✅ Order Confirmed & Invoice (${orderData.orderId}) — ${PRODUCT.name}`,
            html: getCustomerOrderHtml(orderData),
            attachments: invoiceAttachment,
          }),
        ]);

        return NextResponse.json({ success: true, message: "Webhook processed" });
      }
    }

    return NextResponse.json({ success: true, message: "Event ignored" });
  } catch (error) {
    console.error("[Razorpay Webhook Error]", error);
    const message = error instanceof Error ? error.message : "Webhook error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
