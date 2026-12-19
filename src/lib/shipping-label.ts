import jsPDF from "jspdf";
import { PRODUCT, type PriceBreakdown } from "./product";

export interface ShippingLabelCustomer {
  name: string;
  mobile: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ShippingLabelParams {
  orderId: string;
  paymentId?: string;
  paymentStatus?: string;
  customer: ShippingLabelCustomer;
  pricing: PriceBreakdown;
  dateStr?: string;
}

/**
 * Builds a print-ready A6 (105 × 148 mm / ~4×6 in) Flipkart/Amazon-style
 * thermal-printer friendly courier shipping label PDF (without barcode).
 */
export function buildShippingLabelDoc(params: ShippingLabelParams): jsPDF {
  const { orderId, paymentId, paymentStatus = "PREPAID", customer, pricing } = params;
  const dateLabel =
    params.dateStr ||
    new Date().toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  // A6 thermal label size (105mm × 148mm)
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a6" });

  const pageW = 105;
  const boxX = 4;
  const boxW = pageW - boxX * 2; // 97mm
  const black: [number, number, number] = [0, 0, 0];
  const dark: [number, number, number] = [30, 41, 59];
  const muted: [number, number, number] = [90, 100, 115];
  const lightFill: [number, number, number] = [243, 246, 249];

  // Outer dashed scissor-cut guide
  doc.setDrawColor(175, 180, 190);
  doc.setLineWidth(0.25);
  doc.setLineDashPattern([1.5, 1.5], 0);
  doc.rect(2, 2, pageW - 4, 144);
  doc.setLineDashPattern([], 0);

  // Main solid black label frame (y = 4 to 142 -> height = 138mm)
  doc.setDrawColor(...black);
  doc.setLineWidth(0.65);
  doc.rect(boxX, 4, boxW, 138);

  // === 1. TOP HEADER BAR (y: 4 -> 18, height: 14mm) ===
  doc.setFillColor(0, 0, 0);
  doc.rect(boxX, 4, boxW, 14, "F");

  // White medical cross emblem on left
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(boxX + 3, 6.8, 8.4, 8.4, 1.2, 1.2, "F");
  doc.setFillColor(0, 0, 0);
  doc.rect(boxX + 6.45, 8.1, 1.5, 5.8, "F");
  doc.rect(boxX + 4.3, 10.25, 5.8, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.text("GENMED", boxX + 13.5, 10.8);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "normal");
  doc.text("SHOPPES PVT. LTD. | ISO 9001:2015", boxX + 13.5, 15.2);

  // PREPAID / COD inverted badge on right
  const isPrepaid =
    paymentStatus.toUpperCase().includes("PREPAID") ||
    paymentStatus.toUpperCase().includes("PAID");
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(boxX + boxW - 26, 6.5, 23, 9, 1.2, 1.2, "F");
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(isPrepaid ? "PREPAID" : "COD", boxX + boxW - 14.5, 12.1, { align: "center" });

  // === 2. ORDER DETAILS + PINCODE SORTING BAND (y: 18 -> 38, height: 20mm) ===
  let y = 18;
  doc.setDrawColor(...black);
  doc.setLineWidth(0.45);
  doc.line(boxX, y + 20, boxX + boxW, y + 20);

  // Left (63mm): Clean Order ID, Date & Dispatch Info (no barcode)
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.3, 62.4, 4.6, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.text("ORDER / DISPATCH DETAILS", boxX + 3.5, y + 3.6);

  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(orderId, boxX + 3.5, y + 10.6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(...dark);
  doc.text(`Order Date: ${dateLabel}`, boxX + 3.5, y + 15);
  doc.setFontSize(6.8);
  doc.setTextColor(...muted);
  doc.text("Dispatch: Surface / Air  |  Standard Parcel", boxX + 3.5, y + 18.6);

  // Vertical divider
  doc.line(boxX + 63, y, boxX + 63, y + 20);

  // Right (34mm): Pincode Sort Box
  const pinCenterX = boxX + 63 + (boxW - 63) / 2;
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 63.3, y + 0.3, boxW - 63.6, 4.6, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.text("DELIVERY PINCODE", pinCenterX, y + 3.6, { align: "center" });

  doc.setFontSize(14.5);
  doc.text(String(customer.pincode || "------"), pinCenterX, y + 12.2, { align: "center" });

  doc.setFontSize(6.5);
  doc.setTextColor(...dark);
  doc.text(String(customer.state || "INDIA").slice(0, 18).toUpperCase(), pinCenterX, y + 17.6, {
    align: "center",
  });

  // === 3. DELIVER TO / CUSTOMER ADDRESS (y: 38 -> 75, height: 37mm) ===
  y = 38;
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 5.4, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.text("SHIP TO / DELIVER TO:", boxX + 3.5, y + 4);
  if (isPrepaid) {
    doc.setFontSize(6.4);
    doc.setTextColor(...muted);
    doc.text("DO NOT COLLECT CASH", boxX + boxW - 3.5, y + 4, { align: "right" });
  }

  // Customer Name
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.text(String(customer.name || "Customer").slice(0, 32).toUpperCase(), boxX + 3.5, y + 11.2);

  // Full Address (up to 4 clean lines)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...dark);
  const fullAddr = `${customer.address || ""},\n${customer.city || ""}, ${customer.state || ""} - ${customer.pincode || ""}`;
  const addrLines = doc.splitTextToSize(fullAddr, boxW - 7);
  doc.text(addrLines.slice(0, 4), boxX + 3.5, y + 16.2);

  // Clean Mobile Bar at bottom of address block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text(`MOB: +91 ${customer.mobile || ""}`, boxX + 3.5, y + 34.2);

  y = 75;
  doc.setDrawColor(...black);
  doc.setLineWidth(0.45);
  doc.line(boxX, y, boxX + boxW, y);

  // === 4. PARCEL META STRIP (y: 75 -> 86, height: 11mm) ===
  const approxWeightKg = (Math.max(1, pricing.qty) * 0.45).toFixed(2);
  const colW = boxW / 3;
  doc.line(boxX + colW, y, boxX + colW, y + 11);
  doc.line(boxX + colW * 2, y, boxX + colW * 2, y + 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.setTextColor(...muted);
  doc.text("QUANTITY", boxX + colW * 0.5, y + 3.8, { align: "center" });
  doc.text("WEIGHT (EST.)", boxX + colW * 1.5, y + 3.8, { align: "center" });
  doc.text("HSN CODE", boxX + colW * 2.5, y + 3.8, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(...black);
  doc.text(`${pricing.qty} ${pricing.qty === 1 ? "Kit" : "Kits"}`, boxX + colW * 0.5, y + 8.8, {
    align: "center",
  });
  doc.text(`${approxWeightKg} kg`, boxX + colW * 1.5, y + 8.8, { align: "center" });
  doc.text(PRODUCT.hsn, boxX + colW * 2.5, y + 8.8, { align: "center" });

  y = 86;
  doc.line(boxX, y, boxX + boxW, y);

  // === 5. ITEM DESCRIPTION & TOTAL (y: 86 -> 111, height: 25mm) ===
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 5.4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...black);
  doc.text("ITEM DESCRIPTION", boxX + 3.5, y + 4);
  doc.text("QTY", boxX + 68, y + 4, { align: "center" });
  doc.text("AMOUNT", boxX + boxW - 3.5, y + 4, { align: "right" });

  y += 5.6;
  doc.line(boxX, y, boxX + boxW, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("GENMED First-Aid Kit (10-in-1)", boxX + 3.5, y + 5.2);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...muted);
  doc.text("Pain Relief Gel, Povidone-Iodine, Antiseptic & 7 Essentials", boxX + 3.5, y + 9.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...black);
  doc.text(String(pricing.qty), boxX + 68, y + 6.8, { align: "center" });
  doc.text(`Rs. ${pricing.grandTotal}`, boxX + boxW - 3.5, y + 6.8, { align: "right" });

  y += 12.4;
  doc.setLineWidth(0.3);
  doc.line(boxX, y, boxX + boxW, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...muted);
  doc.text(paymentId ? `TXN: ${paymentId}` : "Payment: Verified Online", boxX + 3.5, y + 4.6);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  doc.setTextColor(...black);
  doc.text(`TOTAL: Rs. ${pricing.grandTotal} (Incl. Taxes)`, boxX + boxW - 3.5, y + 4.8, {
    align: "right",
  });

  // === 6. RETURN ADDRESS (y: 111 -> 134, height: 23mm) ===
  y = 111;
  doc.setLineWidth(0.45);
  doc.line(boxX, y, boxX + boxW, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.setTextColor(...muted);
  doc.text("IF UNDELIVERED, PLEASE RETURN TO:", boxX + 3.5, y + 4.8);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...black);
  doc.text(PRODUCT.businessName, boxX + 3.5, y + 9.8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(...dark);
  doc.text(`Web: ${PRODUCT.website}   |   Ph: ${PRODUCT.supportPhone}`, boxX + 3.5, y + 14.4);
  doc.text(`Email: ${PRODUCT.supportEmail}`, boxX + 3.5, y + 18.6);

  // === 7. BOTTOM CAUTION STRIP (y: 134 -> 142, height: 8mm) ===
  doc.setFillColor(0, 0, 0);
  doc.rect(boxX, 134, boxW, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.text(
    "HANDLE WITH CARE  |  MEDICAL FIRST-AID KIT  |  KEEP DRY",
    boxX + boxW / 2,
    139.2,
    { align: "center" }
  );

  // Outer cut instruction
  doc.setTextColor(125, 130, 140);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.5);
  doc.text("Cut along dashed line & affix flat on parcel box", pageW / 2, 145.4, {
    align: "center",
  });

  return doc;
}

/** Browser helper: directly downloads the A6 courier shipping label PDF */
export function generateAndDownloadShippingLabel(params: ShippingLabelParams) {
  const doc = buildShippingLabelDoc(params);
  doc.save(`GENMED_ShippingLabel_${params.orderId}.pdf`);
}

/** Server helper: returns a Node Buffer to attach directly to Admin order emails */
export function getShippingLabelPdfBuffer(params: ShippingLabelParams): Buffer {
  const doc = buildShippingLabelDoc(params);
  return Buffer.from(doc.output("arraybuffer"));
}
