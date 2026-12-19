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
 * Deterministic crisp vector barcode bars derived from orderId
 * (high-contrast visual tracking strip similar to Flipkart/Amazon labels).
 */
function drawOrderBarcode(doc: jsPDF, text: string, x: number, y: number, w: number, h: number) {
  let seed = 0;
  for (let i = 0; i < text.length; i++) {
    seed = (seed * 31 + text.charCodeAt(i)) >>> 0;
  }

  let cursor = x;
  const endX = x + w;
  doc.setFillColor(0, 0, 0);

  // Start guard
  doc.rect(cursor, y, 1.2, h, "F");
  cursor += 2;
  doc.rect(cursor, y, 0.7, h, "F");
  cursor += 1.6;

  while (cursor < endX - 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const barW = 0.55 + ((seed & 7) / 7) * 1.15;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const gapW = 0.5 + ((seed & 3) / 3) * 0.9;
    if (cursor + barW > endX - 3.6) break;
    doc.rect(cursor, y, barW, h, "F");
    cursor += barW + gapW;
  }

  // Stop guard
  doc.rect(endX - 2.9, y, 0.7, h, "F");
  doc.rect(endX - 1.4, y, 1.2, h, "F");
}

/**
 * Builds a print-ready A6 (105 × 148 mm / ~4×6 in) Flipkart/Amazon-style
 * thermal-printer friendly courier shipping label PDF.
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
  const margin = 4;
  const boxX = margin;
  const boxW = pageW - margin * 2; // 97mm
  const black: [number, number, number] = [0, 0, 0];
  const dark: [number, number, number] = [30, 41, 59];
  const muted: [number, number, number] = [85, 95, 110];

  // Outer dashed cut guide
  doc.setDrawColor(160, 160, 160);
  doc.setLineWidth(0.25);
  doc.setLineDashPattern([1.5, 1.5], 0);
  doc.rect(2, 2, pageW - 4, 144);
  doc.setLineDashPattern([], 0);

  // Main solid black label frame
  doc.setDrawColor(...black);
  doc.setLineWidth(0.6);
  doc.rect(boxX, 4, boxW, 138);

  // === 1. TOP HEADER: BRAND + PREPAID BADGE ===
  doc.setFillColor(0, 0, 0);
  doc.rect(boxX, 4, boxW, 15, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("GENMED", boxX + 3.5, 11.2);
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.text("SHOPPES PVT. LTD. | ISO 9001:2015", boxX + 3.5, 15.8);

  // Prepaid inverted pill
  const isPrepaid = paymentStatus.toUpperCase().includes("PREPAID") || paymentStatus.toUpperCase().includes("PAID");
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(boxX + boxW - 28, 6.8, 25, 9.4, 1, 1, "F");
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(isPrepaid ? "PREPAID" : "COD", boxX + boxW - 15.5, 12.6, { align: "center" });

  // === 2. PINCODE SORTING BAND + ORDER BARCODE ===
  let y = 19;
  doc.setLineWidth(0.45);
  doc.line(boxX, y + 20, boxX + boxW, y + 20);

  // Left: Barcode + Order ID
  drawOrderBarcode(doc, orderId, boxX + 3.5, y + 2.5, 58, 10.5);
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text(`AWB / ORDER: ${orderId}`, boxX + 3.5, y + 16.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...muted);
  doc.text(`Date: ${dateLabel}`, boxX + 3.5, y + 19.2);

  // Vertical divider before PIN sorting box
  doc.line(boxX + 64, y, boxX + 64, y + 20);

  // Right: Big Sort PINCODE Box
  doc.setTextColor(...muted);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.text("DELIVERY PIN", boxX + 80.5, y + 4.8, { align: "center" });
  doc.setTextColor(...black);
  doc.setFontSize(14);
  doc.text(String(customer.pincode || "------"), boxX + 80.5, y + 12.5, { align: "center" });
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "bold");
  doc.text(String(customer.state || "INDIA").slice(0, 18).toUpperCase(), boxX + 80.5, y + 17.5, {
    align: "center",
  });

  // === 3. DELIVER TO (CUSTOMER SHIPPING ADDRESS) ===
  y = 39;
  doc.setFillColor(241, 245, 249);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 5.5, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("SHIP TO / DELIVER TO:", boxX + 3.5, y + 4.2);

  doc.setFontSize(12);
  doc.text(String(customer.name || "Customer").toUpperCase(), boxX + 3.5, y + 11.2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(...dark);
  const fullAddr = `${customer.address || ""},\n${customer.city || ""}, ${customer.state || ""} - ${customer.pincode || ""}`;
  const addrLines = doc.splitTextToSize(fullAddr, boxW - 7);
  doc.text(addrLines.slice(0, 4), boxX + 3.5, y + 16.5);

  // Mobile strip
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text(`MOB: +91 ${customer.mobile || ""}`, boxX + 3.5, y + 33.2);

  if (isPrepaid) {
    doc.setFontSize(6.8);
    doc.setTextColor(...muted);
    doc.text("DO NOT COLLECT CASH — ALREADY PAID ONLINE", boxX + boxW - 3.5, y + 33.2, {
      align: "right",
    });
  }

  y = 75.5;
  doc.setLineWidth(0.45);
  doc.line(boxX, y, boxX + boxW, y);

  // === 4. PARCEL META STRIP ===
  const approxWeightKg = (Math.max(1, pricing.qty) * 0.45).toFixed(2);
  const metaY = y;
  doc.line(boxX + 32, metaY, boxX + 32, metaY + 11);
  doc.line(boxX + 64, metaY, boxX + 64, metaY + 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.setTextColor(...muted);
  doc.text("QTY / BOXES", boxX + 16, metaY + 3.8, { align: "center" });
  doc.text("APPROX WT.", boxX + 48, metaY + 3.8, { align: "center" });
  doc.text("HSN CODE", boxX + 80.5, metaY + 3.8, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text(`${pricing.qty} ${pricing.qty === 1 ? "Kit" : "Kits"}`, boxX + 16, metaY + 8.8, {
    align: "center",
  });
  doc.text(`${approxWeightKg} kg`, boxX + 48, metaY + 8.8, { align: "center" });
  doc.text(PRODUCT.hsn, boxX + 80.5, metaY + 8.8, { align: "center" });

  y = metaY + 11;
  doc.line(boxX, y, boxX + boxW, y);

  // === 5. ORDER ITEM TABLE ===
  doc.setFillColor(241, 245, 249);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 5.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...black);
  doc.text("ITEM DESCRIPTION", boxX + 3.5, y + 4);
  doc.text("QTY", boxX + 70, y + 4, { align: "center" });
  doc.text("AMOUNT", boxX + boxW - 3.5, y + 4, { align: "right" });

  y += 5.7;
  doc.line(boxX, y, boxX + boxW, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  doc.text("GENMED First-Aid Kit (10-in-1)", boxX + 3.5, y + 5.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...muted);
  doc.text("Pain Relief Gel, Povidone-Iodine, Antiseptic & 7 Essentials", boxX + 3.5, y + 9.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...black);
  doc.text(String(pricing.qty), boxX + 70, y + 6.5, { align: "center" });
  doc.text(`Rs. ${pricing.grandTotal}`, boxX + boxW - 3.5, y + 6.5, { align: "right" });

  y += 12.5;
  doc.setLineWidth(0.3);
  doc.line(boxX, y, boxX + boxW, y);

  // Total & Payment ID row
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...muted);
  doc.text(paymentId ? `TXN: ${paymentId}` : "Payment: Verified Online", boxX + 3.5, y + 4.8);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...black);
  doc.text(`TOTAL: Rs. ${pricing.grandTotal} (Incl. Taxes)`, boxX + boxW - 3.5, y + 5, {
    align: "right",
  });

  y += 7.5;
  doc.setLineWidth(0.45);
  doc.line(boxX, y, boxX + boxW, y);

  // === 6. SHIPPED BY / RETURN ADDRESS ===
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.setTextColor(...muted);
  doc.text("IF UNDELIVERED, PLEASE RETURN TO:", boxX + 3.5, y + 4.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  doc.setTextColor(...black);
  doc.text(PRODUCT.businessName, boxX + 3.5, y + 9.2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(...dark);
  doc.text(`Web: ${PRODUCT.website}   |   Ph: ${PRODUCT.supportPhone}`, boxX + 3.5, y + 13.4);
  doc.text(`Email: ${PRODUCT.supportEmail}`, boxX + 3.5, y + 17.2);

  // Bottom caution bar
  doc.setFillColor(0, 0, 0);
  doc.rect(boxX, 134, boxW, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.text(
    "HANDLE WITH CARE  •  MEDICAL FIRST-AID KIT  •  KEEP DRY",
    boxX + boxW / 2,
    139.2,
    { align: "center" }
  );

  // Tiny footer cut note
  doc.setTextColor(120, 120, 120);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.5);
  doc.text("Cut along dashed line & affix flat on parcel box", pageW / 2, 145.3, {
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
