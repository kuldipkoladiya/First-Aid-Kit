import { NextResponse } from "next/server";
import crypto from "crypto";
import Razorpay from "razorpay";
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
import { getReceiptPdfBuffer } from "@/lib/receipt";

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

    const keyId = (
      process.env.RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      ""
    ).trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: "RAZORPAY_KEY_SECRET is not configured." },
        { status: 500 }
      );
    }

    const pricing = calculatePrice(Number(qty || 1), "upi");

    // 1. Primary: Strict HMAC-SHA256 signature verification
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const receivedBuf = Buffer.from(signature, "utf8");

    let isValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);
    let verificationMethod = "HMAC-SHA256";

    // 2. Fallback: Direct server-to-server verification via Razorpay API
    // (100% authentic — comes straight from Razorpay using your secret key)
    if (!isValid && keyId) {
      try {
        const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const payment = await rzp.payments.fetch(paymentId);
        const amountMatches = Number(payment.amount) === pricing.grandTotal * 100;
        const orderMatches = payment.order_id === orderId;
        const statusOk = payment.status === "captured" || payment.status === "authorized";

        if (orderMatches && amountMatches && statusOk) {
          isValid = true;
          verificationMethod = "Razorpay-API";
          console.warn("[Razorpay Verified via API Fallback]", {
            orderId,
            paymentId,
            status: payment.status,
          });
        } else {
          console.error("[Razorpay API Verify Failed]", {
            orderId,
            paymentId,
            fetchedOrderId: payment.order_id,
            fetchedAmount: payment.amount,
            expectedAmount: pricing.grandTotal * 100,
            status: payment.status,
          });
        }
      } catch (fetchErr) {
        console.error("[Razorpay Fetch Payment Error]", fetchErr);
      }
    }

    if (!isValid) {
      console.error("[Razorpay Verify Signature Mismatch]", {
        orderId,
        paymentId,
        expectedLen: expectedBuf.length,
        receivedLen: receivedBuf.length,
      });
      return NextResponse.json(
        {
          success: false,
          error: `Payment verification failed for ${paymentId}. Please contact support if amount was deducted.`,
        },
        { status: 400 }
      );
    }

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

    // Build print-ready A6 Flipkart-style shipping label PDF for Admin & PDF Invoice Bill for Customer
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
      const labelPdfBuffer = getShippingLabelPdfBuffer({
        orderId,
        paymentId,
        paymentStatus: "PREPAID",
        customer: customerPayload,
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

    try {
      const invoicePdfBuffer = getReceiptPdfBuffer({
        orderId,
        paymentMethod: orderData.payment,
        paymentId,
        customer: customerPayload,
        pricing,
      });
      invoiceAttachment = [
        {
          filename: `GENMED_FirstAidKit_${orderId}.pdf`,
          content: invoicePdfBuffer,
          contentType: "application/pdf",
        },
      ];
    } catch (invoiceErr) {
      console.warn("[Customer Invoice PDF Error]", invoiceErr);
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
            subject: `✅ Order Confirmed & Invoice (${orderData.orderId}) — ${PRODUCT.name}`,
            html: getCustomerOrderHtml(orderData),
            attachments: invoiceAttachment,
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
      verificationMethod,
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
