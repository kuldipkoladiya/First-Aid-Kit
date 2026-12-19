import { NextResponse } from "next/server";
import { calculatePrice } from "@/lib/product";
import { getShippingLabelPdfBuffer } from "@/lib/shipping-label";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = (searchParams.get("orderId") || "GENMED-ORDER").trim();
    const paymentId = (searchParams.get("paymentId") || "").trim() || undefined;
    const name = (searchParams.get("name") || "Customer").trim();
    const mobile = (searchParams.get("mobile") || "").trim();
    const address = (searchParams.get("address") || "").trim();
    const city = (searchParams.get("city") || "").trim();
    const state = (searchParams.get("state") || "").trim();
    const pincode = (searchParams.get("pincode") || "").trim();
    const qty = Math.max(1, Number(searchParams.get("qty") || 1));

    const pricing = calculatePrice(qty, "upi");

    const pdfBuffer = getShippingLabelPdfBuffer({
      orderId,
      paymentId,
      paymentStatus: "PREPAID",
      customer: {
        name,
        mobile,
        address,
        city,
        state,
        pincode,
      },
      pricing,
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="GENMED_ShippingLabel_${orderId.replace(/[^a-zA-Z0-9_-]/g, "")}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[Shipping Label GET Error]", err);
    return NextResponse.json({ error: "Could not generate shipping label PDF" }, { status: 500 });
  }
}
