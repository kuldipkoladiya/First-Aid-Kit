import { NextResponse } from "next/server";
import crypto from "crypto";
import { calculatePrice, PRODUCT } from "@/lib/product";
import {
  getAdminEmail,
  getAdminOrderHtml,
  getCustomerOrderHtml,
  getSmtpUser,
  sendMailSafe,
  type OrderEmailData,
} from "@/lib/email-utils";
import { getShippingLabelPdfBuffer } from "@/lib/shipping-label";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      formData,
      qty,
    } = body;

    const orderId = String(razorpay_order_id || "").trim();
    const paymentId = String(razorpay_payment_id || "").trim();
    const signature = String(razorpay_signature || "").trim();

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { success: false, error: "Missing Razorpay payment verification parameters." },
        { status: 400 }
      );
    }

    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: "RAZORPAY_KEY_SECRET is not configured." },
        { status: 500 }
      );
    }

    // Strict HMAC-SHA256 signature verification
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const receivedBuf = Buffer.from(signature, "utf8");

    const isValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!isValid) {
      console.error("[Razorpay Verify Signature Mismatch]", {
        orderId,
        paymentId,
        expectedLen: expectedBuf.length,
        receivedLen: receivedBuf.length,
      });
      return NextResponse.json(
        { success: false, error: "Invalid payment signature. Verification failed." },
        { status: 400 }
      );
    }

    const pricing = calculatePrice(Number(qty || 1), "upi");

    const orderData: OrderEmailData = {
      orderId,
      paymentId,
      name: formData?.name || "Customer",
      mobile: formData?.mobile || "",
      email: formData?.email || "",
      address: formData?.address || "",
      city: formData?.city || "",
      state: formData?.state || "",
      pincode: formData?.pincode || "",
      qty: pricing.qty,
      unitPrice: pricing.unitPrice,
      subtotal: pricing.subtotal,
      discountPercent: pricing.discountPercent,
      discountAmount: pricing.discountAmount,
      total: pricing.grandTotal,
      payment: "Online / UPI (Razorpay Verified)",
    };

    // Build print-ready A6 Flipkart-style shipping label PDF for the Admin email attachment
    let labelAttachment: Array<{ filename: string; content: Buffer; contentType: string }> = [];
    try {
      const labelPdfBuffer = getShippingLabelPdfBuffer({
        orderId,
        paymentId,
        paymentStatus: "PREPAID",
        customer: {
          name: orderData.name,
          mobile: orderData.mobile,
          email: orderData.email,
          address: orderData.address,
          city: orderData.city,
          state: orderData.state,
          pincode: orderData.pincode,
        },
        pricing,
      });
      labelAttachment = [
        {
          filename: `GENMED_ShippingLabel_${orderId}.pdf`,
          content: labelPdfBuffer,
          contentType: "application/pdf",
        },
      ];
    } catch (labelErr) {
      console.warn("[Shipping Label PDF Error]", labelErr);
    }

    const [adminResult, customerResult] = await Promise.allSettled([
      sendMailSafe({
        from: `"${PRODUCT.name} Orders" <${getSmtpUser()}>`,
        to: getAdminEmail(),
        replyTo: orderData.email || undefined,
        subject: `🚨 PAID ORDER: ${orderData.name} — ${orderData.qty} Kit(s) (₹${orderData.total})`,
        html: getAdminOrderHtml(orderData),
        attachments: labelAttachment,
      }),
      orderData.email
        ? sendMailSafe({
            from: `"${PRODUCT.name}" <${getSmtpUser()}>`,
            to: orderData.email,
            subject: `✅ Order Confirmed (${orderData.orderId}) — ${PRODUCT.name}`,
            html: getCustomerOrderHtml(orderData),
          })
        : Promise.resolve({ sent: false, skipped: true }),
    ]);

    if (adminResult.status === "rejected") {
      console.error("[Admin Order Email Failed]", adminResult.reason);
    }
    if (customerResult.status === "rejected") {
      console.error("[Customer Order Email Failed]", customerResult.reason);
    }

    return NextResponse.json({
      success: true,
      verified: true,
      orderId,
      paymentId,
      pricing,
      email: {
        admin: adminResult.status === "fulfilled" ? adminResult.value : { sent: false, error: String(adminResult.reason) },
        customer: customerResult.status === "fulfilled" ? customerResult.value : { sent: false, error: String(customerResult.reason) },
      },
    });
  } catch (error) {
    console.error("[Razorpay Verify Error]", error);
    const message = error instanceof Error ? error.message : "Payment verification failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
