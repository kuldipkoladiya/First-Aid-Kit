import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { calculatePrice, generateOrderId, PRODUCT } from "@/lib/product";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const qty = Number(body.qty);

    if (!Number.isFinite(qty) || qty < 1 || qty > PRODUCT.maxRegularQty) {
      return NextResponse.json(
        {
          error: `Quantity must be between 1 and ${PRODUCT.maxRegularQty}. For larger quantities, please use the Bulk Order form.`,
        },
        { status: 400 }
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured in .env.local." },
        { status: 500 }
      );
    }

    // Server-side price calculation prevents client tampering
    const pricing = calculatePrice(qty, "upi");
    const receipt = generateOrderId("FAK");

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const customer = body.customer || {};
    const order = await razorpay.orders.create({
      amount: pricing.grandTotal * 100, // paise
      currency: "INR",
      receipt,
      notes: {
        orderRef: receipt,
        product: PRODUCT.name,
        qty: String(pricing.qty),
        unitPrice: String(pricing.unitPrice),
        discountPercent: String(pricing.discountPercent),
        discountAmount: String(pricing.discountAmount),
        total: String(pricing.grandTotal),
        name: String(customer.name || "").slice(0, 100),
        mobile: String(customer.mobile || "").slice(0, 20),
        email: String(customer.email || "").slice(0, 100),
        address: String(customer.address || "").slice(0, 250),
        city: String(customer.city || "").slice(0, 80),
        state: String(customer.state || "").slice(0, 80),
        pincode: String(customer.pincode || "").slice(0, 12),
      },
    });

    return NextResponse.json({
      success: true,
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt,
      pricing,
    });
  } catch (error) {
    console.error("[Razorpay Create Order Error]", error);
    const message = error instanceof Error ? error.message : "Failed to create payment order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
