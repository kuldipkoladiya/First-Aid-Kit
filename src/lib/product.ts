export const PRODUCT = {
  id: "genmed-first-aid-kit",
  name: "GENMED® First-Aid Kit",
  subtitle: "Complete 9-in-1 Emergency First-Aid Box",
  tagline:
    "Authentic GENMED Shoppes Pvt. Ltd. transparent hard-shell kit packed with Medirest Gel, Povizeal Ointment, Baclon Antiseptic, Tulsi Bandage, Cotton Wool, Crepe Bandage, Tape & 115mm Scissors.",
  hindiTagline: "महंगाई से आज़ादी",
  certification: "ISO 9001 : 2015 Certified Company",
  website: "www.genmed.in",
  socialFacebook: "/genmedshoppes",
  socialInstagram: "/genmed.in",
  facebookUrl: "https://www.facebook.com/genmedshoppes/",
  instagramUrl: "https://www.instagram.com/genmed.in/",
  googleReviewUrl: "https://g.page/r/CXb_P11b2M8PEB0/review",
  sku: "GM-FAK-01",
  hsn: "30065000",
  mrp: 450,
  unitPriceOnline: 249,
  unitPriceCod: 299,
  deliveryCharge: 0,
  maxRegularQty: 20,
  bulkThreshold: 10,
  businessName: "GENMED Shoppes Pvt. Ltd.",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@genmed.in",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+91 84693 87000",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918469387000",
  deliveryTimeline: "3–5 business days across India",
} as const;

export type PaymentMethod = "upi" | "cod" | "whatsapp";

export interface QtyTier {
  minQty: number;
  maxQty: number | null;
  discountPercent: number;
  label: string;
  useCase: string;
  badge?: string;
}

export const QTY_TIERS: QtyTier[] = [
  {
    minQty: 1,
    maxQty: 1,
    discountPercent: 0,
    label: "1 Kit",
    useCase: "Home or Car",
  },
  {
    minQty: 2,
    maxQty: 2,
    discountPercent: 2,
    label: "Buy 2",
    useCase: "Home + Car",
    badge: "2% Off",
  },
  {
    minQty: 3,
    maxQty: 4,
    discountPercent: 4,
    label: "Buy 3",
    useCase: "Family Pack",
    badge: "Popular",
  },
  {
    minQty: 5,
    maxQty: 9,
    discountPercent: 5,
    label: "Buy 5",
    useCase: "Multi-Room & Trips",
    badge: "5% Off",
  },
  {
    minQty: 10,
    maxQty: 19,
    discountPercent: 7,
    label: "Buy 10",
    useCase: "Office / Clinic",
    badge: "7% Off",
  },
  {
    minQty: 20,
    maxQty: null,
    discountPercent: 10,
    label: "Buy 20",
    useCase: "Bulk / Fleet Pack",
    badge: "Best Value",
  },
];

export function getDiscountPercent(qty: number): number {
  const safeQty = Math.max(1, Math.floor(qty));
  if (safeQty >= 20) return 10;
  if (safeQty >= 10) return 7;
  if (safeQty >= 5) return 5;
  if (safeQty >= 3) return 4;
  if (safeQty >= 2) return 2;
  return 0;
}

export interface PriceBreakdown {
  qty: number;
  unitPrice: number;
  mrpTotal: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  deliveryCharge: number;
  grandTotal: number;
  perKitPrice: number;
  savingsVsMrp: number;
}

export function calculatePrice(qty: number, paymentMethod: PaymentMethod = "upi"): PriceBreakdown {
  const safeQty = Math.min(PRODUCT.maxRegularQty, Math.max(1, Math.floor(qty || 1)));
  const unitPrice = paymentMethod === "cod" ? PRODUCT.unitPriceCod : PRODUCT.unitPriceOnline;
  const mrpTotal = safeQty * PRODUCT.mrp;
  const subtotal = safeQty * unitPrice;
  const discountPercent = getDiscountPercent(safeQty);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const deliveryCharge = PRODUCT.deliveryCharge;
  const grandTotal = subtotal - discountAmount + deliveryCharge;
  const perKitPrice = Math.round(grandTotal / safeQty);
  const savingsVsMrp = mrpTotal - grandTotal;

  return {
    qty: safeQty,
    unitPrice,
    mrpTotal,
    subtotal,
    discountPercent,
    discountAmount,
    deliveryCharge,
    grandTotal,
    perKitPrice,
    savingsVsMrp,
  };
}

export function generateOrderId(prefix = "GM"): string {
  const now = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${now}${rand}`;
}

export function buildWhatsAppOrderMessage(params: {
  orderId: string;
  paymentId?: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  qty: number;
  paymentLabel: string;
  pricing: PriceBreakdown;
}): string {
  const {
    orderId,
    paymentId,
    name,
    mobile,
    email,
    address,
    city,
    state,
    pincode,
    qty,
    paymentLabel,
    pricing,
  } = params;

  const discountLine =
    pricing.discountAmount > 0
      ? `\nDiscount (${pricing.discountPercent}%): -₹${pricing.discountAmount}`
      : "";

  const paymentIdLine = paymentId ? `\n*Payment ID:* ${paymentId}` : "";

  return [
    `✅ *NEW PAID ORDER — GENMED® FIRST-AID KIT*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `*Order ID:* ${orderId}${paymentIdLine}`,
    `*Payment Status:* ${paymentLabel}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `*Product:* ${PRODUCT.name}`,
    `*Quantity:* ${qty} ${qty === 1 ? "Kit" : "Kits"}`,
    `*Unit Price:* ₹${pricing.unitPrice}`,
    `*Subtotal:* ₹${pricing.subtotal}${discountLine}`,
    `*Shipping:* ${pricing.deliveryCharge === 0 ? "FREE" : `₹${pricing.deliveryCharge}`}`,
    `*Total Paid:* ₹${pricing.grandTotal}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `*Customer Details*`,
    `Name: ${name}`,
    `Mobile: ${mobile}`,
    `Email: ${email}`,
    `Address: ${address}`,
    `Location: ${city}, ${state} - ${pincode}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `GENMED Shoppes Pvt. Ltd. (${PRODUCT.website})`,
    `Please confirm dispatch & share tracking details.`,
  ].join("\n");
}

export function buildWhatsAppBulkMessage(params: {
  inquiryId: string;
  companyName: string;
  contactName: string;
  mobile: string;
  email: string;
  qty: number;
  city: string;
  state: string;
  gstNumber?: string;
  organizationType: string;
  requiredBy?: string;
  notes?: string;
}): string {
  const lines = [
    `*BULK ORDER INQUIRY — GENMED® FIRST-AID KIT*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `*Inquiry ID:* ${params.inquiryId}`,
    `*Organization:* ${params.companyName} (${params.organizationType})`,
    `*Estimated Qty:* ${params.qty} Kits`,
    `*Contact:* ${params.contactName}`,
    `*Mobile:* ${params.mobile}`,
    `*Email:* ${params.email}`,
    `*Delivery Location:* ${params.city}, ${params.state}`,
  ];
  if (params.gstNumber) lines.push(`*GST No:* ${params.gstNumber}`);
  if (params.requiredBy) lines.push(`*Required By:* ${params.requiredBy}`);
  if (params.notes) lines.push(`*Notes:* ${params.notes}`);
  lines.push(`━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`Please share your best GST wholesale quotation & delivery timeline.`);
  return lines.join("\n");
}

export type KitCategory = "all" | "relief" | "dressing" | "tools";

export interface KitItem {
  name: string;
  qty: string;
  brandTag: string;
  category: Exclude<KitCategory, "all">;
  purpose: string;
  highlight?: boolean;
}

export const KIT_CONTENTS: KitItem[] = [
  {
    name: "Medirest Pain Relief Gel",
    qty: "1 Tube",
    brandTag: "GENMED",
    category: "relief",
    purpose: "Diclofenac, Virgin Linseed Oil, Methyl Salicylate & Menthol — rapid relief from pain, sprain & strain.",
    highlight: true,
  },
  {
    name: "Povizeal Ointment (पोविजील)",
    qty: "15g Tube",
    brandTag: "USP 5% w/w",
    category: "relief",
    purpose: "Povidone-Iodine microbicidal water-soluble ointment for cuts, wounds & infection prevention.",
    highlight: true,
  },
  {
    name: "Baclon Antiseptic Solution",
    qty: "1 Bottle",
    brandTag: "Antiseptic",
    category: "relief",
    purpose: "Chlorhexidine Gluconate & Cetrimide liquid — powerful germ protector to cleanse minor wounds.",
    highlight: true,
  },
  {
    name: "Tulsi Bandage (Original)",
    qty: "1 Pack",
    brandTag: "Hygienic",
    category: "dressing",
    purpose: "Gentle adhesive wound strips to seal everyday cuts, scrapes & minor bleeding.",
  },
  {
    name: "Absorbent Cotton Wool",
    qty: "1 Pack",
    brandTag: "Handloom",
    category: "dressing",
    purpose: "Soft high-absorbency cotton wool pad for cleaning wounds & applying antiseptic solution.",
  },
  {
    name: "Crepe Roll Bandage (Blue)",
    qty: "1 Roll",
    brandTag: "Support",
    category: "dressing",
    purpose: "Breathable elastic compression wrap for sprains, swelling & holding dressings firm.",
  },
  {
    name: "Medical Adhesive Paper Tape",
    qty: "1 Roll",
    brandTag: "Fixation",
    category: "dressing",
    purpose: "Skin-friendly white surgical tape roll for securing cotton pads & gauze dressings.",
  },
  {
    name: "RU TOP First-Aid Scissors",
    qty: "115 mm",
    brandTag: "Steel",
    category: "tools",
    purpose: "Sharp compact red-grip stainless steel scissors for trimming bandages & tape safely.",
  },
  {
    name: "Transparent Snap-Lock Box",
    qty: "1 Case",
    brandTag: "GENMED®",
    category: "tools",
    purpose: "Rigid clear hard-shell organizer box with easy-clip latch — spot every item instantly.",
  },
];

export const KIT_SPECS = [
  { label: "Brand / Manufacturer", value: "GENMED Shoppes Pvt. Ltd." },
  { label: "Certification", value: "ISO 9001 : 2015" },
  { label: "Kit Contents", value: "9 Core Essentials (Complete Box)" },
  { label: "Box Material", value: "Clear Snap-Lock Hard Shell" },
  { label: "Key Formulations", value: "Medirest • Povizeal • Baclon" },
  { label: "Scissors Size", value: "115 mm Stainless Steel" },
  { label: "HSN Code", value: PRODUCT.hsn },
  { label: "Portal", value: PRODUCT.website },
];
