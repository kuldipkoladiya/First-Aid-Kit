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
 * Builds a print-ready A6 (105 × 148 mm / ~4×6 in) courier shipping label PDF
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

  // A6 thermal label size (105mm × 148mm) — full-fill layout with minimal 2mm safe margin
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a6" });

  const pageW = 105;
  const boxX = 2;
  const boxY = 2;
  const boxW = pageW - boxX * 2; // 101mm
  const boxH = 144; // y: 2 -> 146mm (fills full 148mm A6 height)
  const black: [number, number, number] = [0, 0, 0];
  const dark: [number, number, number] = [20, 30, 45];
  const muted: [number, number, number] = [80, 90, 105];
  const lightFill: [number, number, number] = [243, 246, 249];

  // Main solid black label frame (y = 2 to 146)
  doc.setDrawColor(...black);
  doc.setLineWidth(0.65);
  doc.rect(boxX, boxY, boxW, boxH);

  // === 1. TOP HEADER BAR WITH OFFICIAL GENMED® LOGO (y: 2 -> 20, height: 18mm) ===
  doc.setFillColor(255, 255, 255);
  doc.rect(boxX + 0.3, boxY + 0.3, boxW - 0.6, 17.4, "F");

  // Render crisp GENMED® logo on the left
  const logoH = 13.8;
  const logoW = logoH * (GENMED_LABEL_LOGO_W / GENMED_LABEL_LOGO_H);
  try {
    doc.addImage(GENMED_LABEL_LOGO_DATA_URL, "PNG", boxX + 2.8, boxY + 2.1, logoW, logoH);
  } catch {
    doc.setTextColor(...black);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("GENMED", boxX + 3.5, boxY + 10);
  }

  // Solid black PREPAID / COD badge on the right
  const isPrepaid =
    paymentStatus.toUpperCase().includes("PREPAID") ||
    paymentStatus.toUpperCase().includes("PAID");
  doc.setFillColor(0, 0, 0);
  doc.roundedRect(boxX + boxW - 28, boxY + 3.5, 25, 11, 1.2, 1.2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(isPrepaid ? "PREPAID" : "COD", boxX + boxW - 15.5, boxY + 10.3, { align: "center" });

  // Strong header bottom divider
  doc.setDrawColor(...black);
  doc.setLineWidth(0.6);
  doc.line(boxX, 20, boxX + boxW, 20);

  // === 2. ORDER DETAILS + PINCODE SORTING BAND (y: 20 -> 40, height: 20mm) ===
  let y = 20;
  doc.setLineWidth(0.45);
  doc.line(boxX, y + 20, boxX + boxW, y + 20);

  // Left (65mm): Clean Order ID, Date & Dispatch Info
  const splitX = boxX + 65;
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.3, 64.4, 4.8, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.text("ORDER / DISPATCH DETAILS", boxX + 3.2, y + 3.7);

  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.8);
  doc.text(orderId, boxX + 3.2, y + 10.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(...dark);
  doc.text(`Order Date: ${dateLabel}`, boxX + 3.2, y + 14.7);
  doc.setFontSize(6.8);
  doc.setTextColor(...muted);
  doc.text(
    paymentId ? `TXN: ${paymentId}` : "Dispatch: Surface / Air  |  Standard Parcel",
    boxX + 3.2,
    y + 18.2
  );

  // Vertical divider
  doc.line(splitX, y, splitX, y + 20);

  // Right (36mm): Pincode Sort Box
  const pinCenterX = splitX + (boxX + boxW - splitX) / 2;
  doc.setFillColor(...lightFill);
  doc.rect(splitX + 0.3, y + 0.3, boxX + boxW - splitX - 0.6, 4.8, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.text("DELIVERY PINCODE", pinCenterX, y + 3.7, { align: "center" });

  doc.setFontSize(16);
  doc.text(String(customer.pincode || "------"), pinCenterX, y + 12.6, { align: "center" });

  doc.setFontSize(6.8);
  doc.setTextColor(...dark);
  doc.text(String(customer.state || "INDIA").slice(0, 18).toUpperCase(), pinCenterX, y + 17.8, {
    align: "center",
  });

  // === 3. DELIVER TO / CUSTOMER ADDRESS — LARGE, BOLD & ZERO BLANK GAP (y: 40 -> 86, height: 46mm) ===
  y = 40;
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 5.4, "F");
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.4);
  doc.text("SHIP TO / DELIVER TO:", boxX + 3.2, y + 4);
  if (isPrepaid) {
    doc.setFontSize(6.6);
    doc.setTextColor(...muted);
    doc.text("DO NOT COLLECT CASH", boxX + boxW - 3.2, y + 4, { align: "right" });
  }

  // Customer Name (Big & Bold)
  const customerName = String(customer.name || "Customer").slice(0, 34).toUpperCase();
  doc.setTextColor(...black);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(customerName.length > 24 ? 14 : 16.5);
  doc.text(customerName, boxX + 3.2, y + 13);

  // Full Address (Big & Easy to Read, dynamically followed by MOB with no blank gap)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...dark);
  const fullAddr = `${customer.address || ""},\n${customer.city || ""}, ${customer.state || ""} - ${customer.pincode || ""}`;
  const addrLines = doc.splitTextToSize(fullAddr, boxW - 6.4).slice(0, 4);
  const addrStartY = y + 20;
  doc.text(addrLines, boxX + 3.2, addrStartY, { lineHeightFactor: 1.3 });

  // Mobile strip positioned cleanly right after the last address line
  const lineStepMm = 12 * 0.352778 * 1.3; // ~5.5mm per line
  const mobY = Math.min(y + 42.5, addrStartY + addrLines.length * lineStepMm + 2.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.setTextColor(...black);
  doc.text(`MOB: +91 ${customer.mobile || ""}`, boxX + 3.2, mobY);

  y = 86;
  doc.setDrawColor(...black);
  doc.setLineWidth(0.45);
  doc.line(boxX, y, boxX + boxW, y);

  // === 4. PARCEL META STRIP (y: 86 -> 98, height: 12mm) ===
  const approxWeightKg = (Math.max(1, pricing.qty) * 0.45).toFixed(2);
  const colW = boxW / 3;
  doc.line(boxX + colW, y, boxX + colW, y + 12);
  doc.line(boxX + colW * 2, y, boxX + colW * 2, y + 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.2);
  doc.setTextColor(...muted);
  doc.text("QUANTITY", boxX + colW * 0.5, y + 4.1, { align: "center" });
  doc.text("WEIGHT (EST.)", boxX + colW * 1.5, y + 4.1, { align: "center" });
  doc.text("HSN CODE", boxX + colW * 2.5, y + 4.1, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...black);
  doc.text(`${pricing.qty} ${pricing.qty === 1 ? "Kit" : "Kits"}`, boxX + colW * 0.5, y + 9.4, {
    align: "center",
  });
  doc.text(`${approxWeightKg} kg`, boxX + colW * 1.5, y + 9.4, { align: "center" });
  doc.text(PRODUCT.hsn, boxX + colW * 2.5, y + 9.4, { align: "center" });

  y = 98;
  doc.line(boxX, y, boxX + boxW, y);

  // === 5. ITEM DESCRIPTION (NO SUBTITLE, NO AMOUNT / NO TOTAL) (y: 98 -> 112, height: 14mm) ===
  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 5.4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...black);
  doc.text("ITEM DESCRIPTION", boxX + 3.2, y + 4);
  doc.text("QTY", boxX + boxW - 3.2, y + 4, { align: "right" });

  y += 5.6;
  doc.line(boxX, y, boxX + boxW, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...black);
  doc.text("GENMED First-Aid Kit (10-in-1)", boxX + 3.2, y + 5.6);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...black);
  doc.text(`${pricing.qty} ${pricing.qty === 1 ? "Kit" : "Kits"}`, boxX + boxW - 3.2, y + 5.6, {
    align: "right",
  });

  // === 6. RETURN ADDRESS — COMPACT, NO EXTRA SPACE (y: 112 -> 138, height: 26mm) ===
  y = 112;
  doc.setLineWidth(0.45);
  doc.line(boxX, y, boxX + boxW, y);

  doc.setFillColor(...lightFill);
  doc.rect(boxX + 0.3, y + 0.2, boxW - 0.6, 5.2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...black);
  doc.text("IF UNDELIVERED, PLEASE RETURN TO:", boxX + 3.2, y + 3.9);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text("Genmed Shoppes Pvt. Ltd.", boxX + 3.2, y + 9.8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(...dark);
  const returnWithPhone = `${RETURN_ADDRESS_BASE} Ph: ${PRODUCT.supportPhone}`;
  const retLines = doc.splitTextToSize(returnWithPhone, boxW - 6.4).slice(0, 2);
  doc.text(retLines, boxX + 3.2, y + 14.2, { lineHeightFactor: 1.25 });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.4);
  doc.setTextColor(...black);
  doc.text(
    `Email: ${PRODUCT.supportEmail}  |  Web: ${PRODUCT.website}`,
    boxX + 3.2,
    y + 23.2
  );

  // === 7. BOTTOM CAUTION STRIP (y: 138 -> 146, height: 8mm) ===
  doc.setFillColor(0, 0, 0);
  doc.rect(boxX, 138, boxW, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.text(
    "HANDLE WITH CARE  |  MEDICAL FIRST-AID KIT  |  KEEP DRY",
    boxX + boxW / 2,
    143.2,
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
