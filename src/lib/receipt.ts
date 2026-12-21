import jsPDF from "jspdf";
import { PRODUCT, type PriceBreakdown } from "./product";
import {
  GENMED_LABEL_LOGO_DATA_URL,
  GENMED_LABEL_LOGO_H,
  GENMED_LABEL_LOGO_W,
} from "./label-logo";

export interface CustomerForm {
  name: string;
  mobile: string;
  email: string;
  address: string;
  address2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ReceiptParams {
  orderId: string;
  paymentMethod: string;
  paymentId?: string;
  customer: CustomerForm;
  pricing: PriceBreakdown;
}

export function buildReceiptDoc(params: ReceiptParams): jsPDF {
  const { orderId, paymentMethod, paymentId, customer, pricing } = params;
  const doc = new jsPDF();
  const date = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

  const genmedGreen: [number, number, number] = [11, 143, 46];
  const genmedRed: [number, number, number] = [214, 31, 38];
  const ink: [number, number, number] = [17, 34, 51];
  const slate600: [number, number, number] = [71, 85, 105];
  const slate400: [number, number, number] = [148, 163, 184];

  // Header
  doc.setFillColor(...ink);
  doc.rect(0, 0, 210, 48, "F");
  doc.setFillColor(...genmedGreen);
  doc.rect(0, 45, 210, 3, "F");

  // Official GENMED® logo inside crisp white rounded header card
  const logoH = 22;
  const logoW = logoH * (GENMED_LABEL_LOGO_W / GENMED_LABEL_LOGO_H);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(18, 9.5, logoW + 8, logoH + 6, 2.5, 2.5, "F");
  try {
    doc.addImage(GENMED_LABEL_LOGO_DATA_URL, "PNG", 22, 12.5, logoW, logoH);
  } catch {
    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("GENMED", 24, 24);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("INVOICE", 190, 22, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Order ID: ${orderId}`, 190, 29, { align: "right" });

  // Bill To
  doc.setTextColor(...ink);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("BILL TO:", 20, 62);

  doc.setFontSize(10);
  doc.text(customer.name || "Customer", 20, 69);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...slate600);
  doc.text(`Mobile: ${customer.mobile}`, 20, 75);
  doc.text(`Email: ${customer.email}`, 20, 81);
  const addrLines = doc.splitTextToSize(
    `${customer.address}, ${customer.city}, ${customer.state} - ${customer.pincode}`,
    85
  );
  doc.text(addrLines, 20, 87);

  // Invoice Details
  doc.setTextColor(...ink);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("ORDER DETAILS:", 120, 62);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...slate600);
  doc.text("Issue Date:", 120, 69);
  doc.text(date, 190, 69, { align: "right" });

  doc.text("Order ID:", 120, 75);
  doc.text(orderId, 190, 75, { align: "right" });

  if (paymentId) {
    doc.text("Payment ID:", 120, 81);
    doc.text(paymentId, 190, 81, { align: "right" });
  }

  doc.setFont("helvetica", "bold");
  doc.setTextColor(...genmedGreen);
  doc.text("Payment:", 120, 88);
  doc.text(paymentMethod, 190, 88, { align: "right" });

  // Table
  const tableY = 112;
  doc.setFillColor(248, 250, 252);
  doc.rect(20, tableY, 170, 10, "F");
  doc.setDrawColor(226, 232, 240);
  doc.line(20, tableY, 190, tableY);
  doc.line(20, tableY + 10, 190, tableY + 10);

  doc.setTextColor(...ink);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("PRODUCT", 24, tableY + 6.5);
  doc.text("UNIT PRICE", 112, tableY + 6.5, { align: "right" });
  doc.text("QTY", 140, tableY + 6.5, { align: "center" });
  doc.text("AMOUNT", 186, tableY + 6.5, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...slate600);
  doc.text(`${PRODUCT.name}`, 24, tableY + 18);
  doc.text(`Rs. ${pricing.unitPrice}`, 112, tableY + 18, { align: "right" });
  doc.text(`${pricing.qty}`, 140, tableY + 18, { align: "center" });
  doc.text(`Rs. ${pricing.subtotal}`, 186, tableY + 18, { align: "right" });

  doc.line(20, tableY + 25, 190, tableY + 25);

  // Summary
  const summaryY = tableY + 35;
  doc.setFontSize(10);
  doc.setTextColor(...slate600);
  doc.text("Subtotal:", 128, summaryY);
  doc.text(`Rs. ${pricing.subtotal}`, 186, summaryY, { align: "right" });

  let cursorY = summaryY + 7;
  if (pricing.discountAmount > 0) {
    doc.setTextColor(21, 128, 61);
    doc.text(`Multi-Qty Discount (${pricing.discountPercent}%):`, 128, cursorY);
    doc.text(`- Rs. ${pricing.discountAmount}`, 186, cursorY, { align: "right" });
    cursorY += 7;
  }

  doc.setTextColor(...slate600);
  doc.text("Delivery:", 128, cursorY);
  doc.text(pricing.deliveryCharge === 0 ? "FREE" : `Rs. ${pricing.deliveryCharge}`, 186, cursorY, {
    align: "right",
  });
  cursorY += 10;

  doc.setFillColor(...genmedRed);
  doc.rect(122, cursorY - 4, 68, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("TOTAL", 127, cursorY + 3.5);
  doc.setFontSize(13);
  doc.text(`Rs. ${pricing.grandTotal}`, 186, cursorY + 3.5, { align: "right" });

  // Footer
  const footerY = 248;
  doc.setDrawColor(...genmedGreen);
  doc.setLineWidth(0.5);
  doc.line(20, footerY, 190, footerY);

  doc.setTextColor(...ink);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Need Support? GENMED Shoppes Pvt. Ltd.", 105, footerY + 8, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...slate600);
  doc.text(`${PRODUCT.website}  |  ${PRODUCT.supportEmail}  |  ${PRODUCT.supportPhone}`, 105, footerY + 14, {
    align: "center",
  });

  doc.setFontSize(8);
  doc.setTextColor(...slate400);
  doc.text(`Computer-generated invoice • ${PRODUCT.businessName} (ISO 9001:2015)`, 105, footerY + 21, {
    align: "center",
  });

  doc.setFillColor(...ink);
  doc.rect(0, 282, 210, 15, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.text("GENMED First-Aid Kit • Genuine Quality, Fair Prices (www.genmed.in)", 105, 291, {
    align: "center",
  });

  return doc;
}

/** Browser helper: directly downloads the PDF invoice */
export function generateAndDownloadReceipt(params: ReceiptParams) {
  const doc = buildReceiptDoc(params);
  doc.save(`GENMED_FirstAidKit_${params.orderId}.pdf`);
}

/** Server helper: returns a Node Buffer to attach directly to Customer order emails */
export function getReceiptPdfBuffer(params: ReceiptParams): Buffer {
  const doc = buildReceiptDoc(params);
  return Buffer.from(doc.output("arraybuffer"));
}
