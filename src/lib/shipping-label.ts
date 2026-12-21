import jsPDF from "jspdf";
import { PRODUCT, type PriceBreakdown } from "./product";
import {
  GENMED_LABEL_LOGO_DATA_URL,
  GENMED_LABEL_LOGO_H,
  GENMED_LABEL_LOGO_W,
} from "./label-logo";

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

const RETURN_ADDRESS_BASE =
  "7015, 7th Floor, Bellagio Textile Market, Nr. Rajmahal AC Mall, Sitanagar Char Rasta, Punagam, Surat-395010. (Gujarat).";

/**
 * Builds a print-ready 3 × 5 inch (76.2 × 127 mm) courier shipping label PDF
 * featuring the GENMED® logo, large recipient name/address, no barcode,
 * no amount/total, and the Surat return address with inline phone & footer contact.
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

  // Exact 3 × 5 inch thermal label size (76.2mm × 127mm) — zero top/bottom scaling whitespace
  const pageW = 76.2;
  const pageH = 127;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [pageW, pageH] });

  const boxX = 1.5;
  const boxY = 1.5;
  const boxW = pageW - boxX * 2; // 73.2mm
  const boxH = pageH - boxY * 2; // 124mm (y: 1.5 -> 125.5mm)
  const black: [number, number, number] = [0, 0, 0];
  const dark: [number, number, number] = [20, 30, 45];
  const muted: [number, number, number] = [80, 90, 105];
  const lightFill: [number, number, number] = [243, 246, 249];

  // Main solid black label frame (y = 1.5 to 125.5)
  doc.setDrawColor(...black);
  doc.setLineWidth(0.55);
  doc.rect(boxX, boxY, boxW, boxH);

  // === 1. TOP HEADER BAR WITH OFFICIAL GENMED® LOGO (y: 1.5 -> 16.5, height: 15mm) ===
  doc.setFillColor(255, 255, 255);
  doc.rect(boxX + 0.3, boxY + 0.3, boxW - 0.6, 14.4, "F");

  const logoH = 11.4;
  const logoW = logoH * (GENMED_LABEL_LOGO_W / GENMED_LABEL_LOGO_H);
  try {
    doc.addImage(GENMED_LABEL_LOGO_DATA_URL, "PNG", boxX + 2, boxY + 1.8, logoW, logoH);
  } catch {
    doc.setTextColor(...black);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("GENMED", boxX + 2.5, boxY + 9);
  }

  // Solid black PREPAID / COD badge on the right
  const isPrepaid =
    paymentStatus.toUpperCase().includes("PREPAID") ||
    paymentStatus.toUpperCase().includes("PAID");
  doc.setFillColor(0, 0, 0);
  doc.roundedRect(boxX + boxW - 22, boxY + 3, 20, 9, 1.2, 1.2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  doc.text(isPrepaid ? "PREPAID" : "COD", boxX + boxW - 12, boxY + 8.6, { align: "center" });

  // Strong header bottom divider
  doc.setDrawColor(...black);
  doc.setLineWidth(0.55);
  doc.line(boxX, 16.5, boxX + boxW, 16.5);

  // === 2. ORDER DETAILS + PINCODE SORTING BAND (y: 16.5 -> 34.5, height: 18mm) ===
  let y = 16.5;
  doc.setLineWidth(0.4);
  doc.line(boxX, y + 18, boxX + boxW, y + 18);

  // Left (47mm): Clean Order ID, Date & Dispatch Info
  const splitX = boxX + 47;
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.3, 46.4, 4.2, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5.4);
  doc.text("ORDER / DISPATCH DETAILS", boxX + 2.2, y + 3.2);

  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.9);
  doc.text(orderId, boxX + 2.2, y + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.4);
  doc.setTextColor(...dark);
  doc.text(`Order Date: ${dateLabel}`, boxX + 2.2, y + 12.8);
  doc.setFontSize(5.8);
  doc.setTextColor(...muted);
  doc.text(
    paymentId ? `TXN: ${paymentId}` : "Dispatch: Surface / Air",
    boxX + 2.2,
    y + 16.2
  );

  // Vertical divider
  doc.line(splitX, y, splitX, y + 18);

  // Right (26.2mm): Pincode Sort Box
  const pinCenterX = splitX + (boxX + boxW - splitX) / 2;
  doc.setFillColor(...lightFill);
  doc.rect(splitX + 0.3, y + 0.3, boxX + boxW - splitX - 0.6, 4.2, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5.4);
  doc.text("DELIVERY PINCODE", pinCenterX, y + 3.2, { align: "center" });

  doc.setFontSize(13.2);
  doc.text(String(customer.pincode || "------"), pinCenterX, y + 11.2, { align: "center" });

  doc.setFontSize(6);
  doc.setTextColor(...dark);
  doc.text(String(customer.state || "INDIA").slice(0, 16).toUpperCase(), pinCenterX, y + 15.8, {
    align: "center",
  });

  // === 3. DELIVER TO / CUSTOMER ADDRESS — LARGE, BOLD & ZERO BLANK GAP (y: 34.5 -> 74.5, height: 40mm) ===
  y = 34.5;
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 4.6, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.3);
  doc.text("SHIP TO / DELIVER TO:", boxX + 2.2, y + 3.4);
  if (isPrepaid) {
    doc.setFontSize(5.8);
    doc.setTextColor(...muted);
    doc.text("DO NOT COLLECT CASH", boxX + boxW - 2.2, y + 3.4, { align: "right" });
  }

  // Customer Name (Big & Bold)
  const customerName = String(customer.name || "Customer").slice(0, 32).toUpperCase();
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(customerName.length > 22 ? 11.5 : 13);
  doc.text(customerName, boxX + 2.2, y + 11);

  // Full Address (Big & Easy to Read, dynamically followed by MOB)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.8);
  doc.setTextColor(...dark);
  const fullAddr = `${customer.address || ""},\n${customer.city || ""}, ${customer.state || ""} - ${customer.pincode || ""}`;
  const addrLines = doc.splitTextToSize(fullAddr, boxW - 4.4).slice(0, 4);
  const addrStartY = y + 16.8;
  doc.text(addrLines, boxX + 2.2, addrStartY, { lineHeightFactor: 1.28 });

  // Mobile strip positioned cleanly right after the last address line
  const lineStepMm = 9.8 * 0.352778 * 1.28; // ~4.42mm per line
  const mobY = Math.min(y + 37.2, addrStartY + addrLines.length * lineStepMm + 2.2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...black);
  doc.text(`MOB: +91 ${customer.mobile || ""}`, boxX + 2.2, mobY);

  y = 74.5;
  doc.setDrawColor(...black);
  doc.setLineWidth(0.4);
  doc.line(boxX, y, boxX + boxW, y);

  // === 4. PARCEL META STRIP (y: 74.5 -> 84.5, height: 10mm) ===
  const approxWeightKg = (Math.max(1, pricing.qty) * 0.45).toFixed(2);
  const colW = boxW / 3;
  doc.line(boxX + colW, y, boxX + colW, y + 10);
  doc.line(boxX + colW * 2, y, boxX + colW * 2, y + 10);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.4);
  doc.setTextColor(...muted);
  doc.text("QUANTITY", boxX + colW * 0.5, y + 3.4, { align: "center" });
  doc.text("WEIGHT (EST.)", boxX + colW * 1.5, y + 3.4, { align: "center" });
  doc.text("HSN CODE", boxX + colW * 2.5, y + 3.4, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...black);
  doc.text(`${pricing.qty} ${pricing.qty === 1 ? "Kit" : "Kits"}`, boxX + colW * 0.5, y + 8, {
    align: "center",
  });
  doc.text(`${approxWeightKg} kg`, boxX + colW * 1.5, y + 8, { align: "center" });
  doc.text(PRODUCT.hsn, boxX + colW * 2.5, y + 8, { align: "center" });

  y = 84.5;
  doc.line(boxX, y, boxX + boxW, y);

  // === 5. ITEM DESCRIPTION (NO SUBTITLE, NO AMOUNT / NO TOTAL) (y: 84.5 -> 97, height: 12.5mm) ===
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 4.6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.setTextColor(...black);
  doc.text("ITEM DESCRIPTION", boxX + 2.2, y + 3.4);
  doc.text("QTY", boxX + boxW - 2.2, y + 3.4, { align: "right" });

  y += 4.8;
  doc.line(boxX, y, boxX + boxW, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...black);
  doc.text("GENMED First-Aid Kit (10-in-1)", boxX + 2.2, y + 5.1);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(...black);
  doc.text(`${pricing.qty} ${pricing.qty === 1 ? "Kit" : "Kits"}`, boxX + boxW - 2.2, y + 5.1, {
    align: "right",
  });

  // === 6. RETURN ADDRESS — COMPACT, NO EXTRA SPACE (y: 97 -> 119.5, height: 22.5mm) ===
  y = 97;
  doc.setLineWidth(0.4);
  doc.line(boxX, y, boxX + boxW, y);

  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 4.4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(...black);
  doc.text("IF UNDELIVERED, PLEASE RETURN TO:", boxX + 2.2, y + 3.3);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...black);
  doc.text("Genmed Shoppes Pvt. Ltd.", boxX + 2.2, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.3);
  doc.setTextColor(...dark);
  const returnWithPhone = `${RETURN_ADDRESS_BASE} Ph: ${PRODUCT.supportPhone}`;
  const retLines = doc.splitTextToSize(returnWithPhone, boxW - 4.4).slice(0, 3);
  doc.text(retLines, boxX + 2.2, y + 11.4, { lineHeightFactor: 1.2 });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.setTextColor(...black);
  doc.text(
    `Email: ${PRODUCT.supportEmail}  |  Web: ${PRODUCT.website}`,
    boxX + 2.2,
    y + 20.6
  );

  // === 7. BOTTOM CAUTION STRIP (y: 119.5 -> 125.5, height: 6mm) ===
  doc.setFillColor(0, 0, 0);
  doc.rect(boxX, 119.5, boxW, 6, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.text(
    "HANDLE WITH CARE  |  MEDICAL FIRST-AID KIT  |  KEEP DRY",
    boxX + boxW / 2,
    123.4,
    { align: "center" }
  );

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
