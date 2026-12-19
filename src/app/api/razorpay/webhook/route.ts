import { NextResponse } from "next/server";
import crypto from "crypto";
import { PRODUCT } from "@/lib/product";
import { getAdminOrderHtml, getCustomerOrderHtml, sendMailSafe } from "@/lib/email-utils";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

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

        await Promise.allSettled([
          sendMailSafe({
            from: `"${PRODUCT.name} (Webhook)" <${process.env.SMTP_USER}>`,
            to: process.env.ADMIN_EMAIL,
            replyTo: orderData.email,
            subject: `🚨 [WEBHOOK] NEW ORDER: ${orderData.name} — ${orderData.qty} Kit(s)`,
            html: getAdminOrderHtml(orderData),
          }),
          sendMailSafe({
            from: `"${PRODUCT.name}" <${process.env.SMTP_USER}>`,
            to: orderData.email,
            subject: `✅ Order Confirmed (${orderData.orderId}) — ${PRODUCT.name}`,
            html: getCustomerOrderHtml(orderData),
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
