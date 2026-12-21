"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Truck,
  CheckCircle2,
  Plus,
  Minus,
  Star,
  Building2,
  Home as HomeIcon,
  Car,
  Compass,
  Briefcase,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  X,
  Headset,
  Award,
  FileDown,
  Lock,
  ArrowRight,
  Bandage,
  Droplets,
  Copy,
  Check,
  AlertCircle,
  MessageSquare,
  XCircle,
  Globe,
  BadgeCheck,
  Sparkles,
  HeartPulse,
} from "lucide-react";
import {
  calculatePrice,
  KIT_CONTENTS,
  KIT_SPECS,
  PRODUCT,
  QTY_TIERS,
  type KitCategory,
} from "@/lib/product";
import { BrandLogo, FacebookIcon, GoogleIcon, InstagramIcon, WhatsAppIcon } from "@/components/Icons";
import { generateAndDownloadShippingLabel } from "@/lib/shipping-label";
import FlyingKitesBg from "@/components/FlyingKitesBg";
import PurchaseNotificationToast from "@/components/PurchaseNotificationToast";
import OrderModal, { type OrderSuccessDetails } from "@/components/OrderModal";
import BulkOrderSection from "@/components/BulkOrderSection";

const GALLERY_IMAGES = [
  {
    src: "/images/hero-slide-1.jpg",
    alt: "GENMED First-Aid Kit Closed Front View",
    caption: "Front Box",
  },
  {
    src: "/images/hero-slide-2.jpg",
    alt: "GENMED First-Aid Kit Open View Showing All 10 Essential Items",
    caption: "Inside View",
  },
  {
    src: "/images/hero-slide-3.jpg",
    alt: "GENMED First-Aid Kit Ready for Uttarayan on a Sunny Gujarat Terrace",
    caption: "Uttarayan Ready",
  },
];

const INVENTORY_TABS: { id: KitCategory; label: string }[] = [
  { id: "all", label: "All 10 Items" },
  { id: "relief", label: "Pain & Antiseptic" },
  { id: "dressing", label: "Bandage & Dressing" },
  { id: "tools", label: "Tools & Case" },
];

const GENMED_ADVANTAGES = [
  {
    title: "Genuine Branded Medicines",
    desc: "Pain Relief Gel (30g), Povidone-Iodine Ointment (15g) & Antiseptic Solution (100 ml).",
  },
  {
    title: "Clear Snap-Lock Hard Shell",
    desc: "Water-resistant, dust-free box — check stock & expiry without opening.",
  },
  {
    title: "Complete Dressing & Wrap Set",
    desc: "10 Bandage Strips, 20g Absorbent Cotton Wool, Roll Bandage & Adhesive Tape.",
  },
  {
    title: "115mm Stainless Steel Scissors",
    desc: "Sharp stainless steel scissors stored securely in its own slot.",
  },
  {
    title: "ISO 9001 : 2015 Certified Co.",
    desc: "Standardized quality packing from GENMED Shoppes Pvt. Ltd.",
  },
  {
    title: "Instant WhatsApp, PDF Bill & Support",
    desc: "Verified Razorpay checkout, auto invoice & 48h damage replacement.",
  },
];

const LOOSE_DRAWBACKS = [
  {
    title: "Missing or Unbranded Essentials",
    desc: "Often lacks pain-relief gel or proper chlorhexidine antiseptic liquid.",
  },
  {
    title: "Flimsy Packing Crushes Tubes",
    desc: "Leaks inside bags, hides expiry dates & mixes cotton with dust.",
  },
  {
    title: "Incomplete Bandage Supplies",
    desc: "Usually forces extra pharmacy runs for crepe wrap or paper tape.",
  },
  {
    title: "No Scissors or Cheap Blades",
    desc: "Fails when you actually need to cut tape or bandage in an emergency.",
  },
  {
    title: "Zero Certification or Traceability",
    desc: "Mixed unsealed items with no standard company quality checks.",
  },
  {
    title: "Costs More Bought Separately",
    desc: "₹400–₹500+ total across shops with no GST bill or replacement.",
  },
];

const QUICK_CARE_PROTOCOL = [
  {
    step: "01",
    icon: Droplets,
    title: "Cuts, Scrapes & Wounds",
    action:
      "Clean with Antiseptic Solution (100 ml) using Absorbent Cotton Wool, apply Povidone-Iodine Ointment (15g), and cover with a Bandage Strip.",
  },
  {
    step: "02",
    icon: HeartPulse,
    title: "Pain, Sprains & Strains",
    action:
      "Massage Pain Relief Gel (30g) gently onto the affected joint or muscle, then support comfortably with the Roll Bandage.",
  },
  {
    step: "03",
    icon: Bandage,
    title: "Clean Dressing & Fixation",
    action:
      "Cut dressings accurately with the First-Aid Scissors and lock cotton pads neatly using skin-friendly Adhesive Tape.",
  },
];

const RATING_BREAKDOWN = [
  { stars: 5, pct: 92 },
  { stars: 4, pct: 6 },
  { stars: 3, pct: 2 },
];

const TOP_BAR_MESSAGES = [
  "🪁 Uttarayan Special: Keep a GENMED® 10-in-1 First-Aid Kit on Every Terrace — Just ₹249",
  "🩹 Sharp Manja Cuts? Stay Ready with Antiseptic Solution, Povidone-Iodine & 10 Bandage Strips",
  "🏠 One Compact Kit for Home, Car, Travel & Rooftop Safety — Order Now & Celebrate Worry-Free",
];

const REVIEWS = [
  {
    name: "Rajesh Patel",
    city: "Ahmedabad, Gujarat",
    rating: 5,
    text: "Bought 2 kits ahead of Uttarayan—one for our terrace and one for the car. Neat transparent box, 30g pain relief gel, 100ml antiseptic solution, and scissors are all nicely packed.",
  },
  {
    name: "Priya Shah",
    city: "Surat, Gujarat",
    rating: 5,
    text: "Really useful during kite flying season when small manja cuts happen on fingers. We cleaned with the antiseptic liquid and put the bandage strip right away without rushing to a medical store.",
  },
  {
    name: "Dr. Nirav Desai",
    city: "Vadodara, Gujarat",
    rating: 5,
    text: "Practical selection of 10 essential items with zero unnecessary filler. The snap-lock clear case makes it easy to check stock and keep in clinics, cars, or family homes.",
  },
  {
    name: "Komal Mehta",
    city: "Rajkot, Gujarat",
    rating: 5,
    text: "Ordered 20 kits at the 10% discount directly on Razorpay and got the complete verified order summary on WhatsApp plus PDF invoice immediately. Delivery reached Rajkot in 3 days.",
  },
  {
    name: "Hitesh Gohil",
    city: "Bhavnagar, Gujarat",
    rating: 5,
    text: "For ₹249 this kit is genuinely great value. Kept one inside every vehicle in our business—cotton wool, roll bandage, adhesive tape, and ointment are all properly sealed.",
  },
  {
    name: "Anjali Joshi",
    city: "Gandhinagar, Gujarat",
    rating: 5,
    text: "We bought the Buy 5 pack for our society common terrace before Makar Sankranti. Everyone appreciated having pain relief gel and antiseptic care handy during the celebration.",
  },
];

const FAQS = [
  {
    q: "What exact items come inside the GENMED® First-Aid Kit?",
    a: "Every sealed kit includes 10 complete essentials: Pain Relief Gel (30g Tube), Povidone-Iodine Ointment (15g Tube), Antiseptic Solution (100 ml), Bandage Strip (10 Pcs), Absorbent Cotton Wool (20g), Roll Bandage (1 Pc), Medical Adhesive Paper Tape (1 Roll), First-Aid Scissors (1 Pc), Adhesive Tape (1 Pc), and the transparent GENMED® snap-lock storage box.",
  },
  {
    q: "How does ordering and WhatsApp confirmation work?",
    a: "Tap 'Order Now', fill in your delivery address, and pay securely on Razorpay (UPI, Card, or NetBanking). Once payment is verified, your full order summary (Order ID, Payment ID, items, total & address) automatically opens in WhatsApp, downloads as a PDF invoice, and emails you a copy.",
  },
  {
    q: "Is GENMED Shoppes Pvt. Ltd. ISO certified?",
    a: "Yes! GENMED Shoppes Pvt. Ltd. is an ISO 9001 : 2015 Certified Company committed to providing genuine quality healthcare essentials at fair prices — महंगाई से आज़ादी.",
  },
  {
    q: "How do multi-quantity discounts work?",
    a: "Discounts apply automatically based on single kit price (₹249): Buy 2 get 2% off, Buy 3 get 4% off, Buy 5 get 5% off, Buy 10 get 7% off, and Buy 20 get 10% off. For larger institutional orders (20+ kits), submit the Bulk Order form below for a custom GST wholesale quotation.",
  },
  {
    q: "How fast is delivery across India?",
    a: "All verified orders dispatch within 24 business hours and deliver FREE across India in 3–5 business days.",
  },
];

const POLICIES: Record<string, { title: string; body: string[] }> = {
  shipping: {
    title: "Shipping & Delivery Policy",
    body: [
      "All verified orders are dispatched within 24 business hours from GENMED Shoppes Pvt. Ltd.",
      "Standard insured pan-India delivery takes 3–5 business days with FREE shipping on every order.",
      "Bulk institutional orders (10+ kits) ship via tracked freight with GST tax invoice included.",
    ],
  },
  returns: {
    title: "Replacement & Hygiene Policy",
    body: [
      "Due to medical hygiene and seal safety standards, opened first-aid kits cannot be returned.",
      "If any unit arrives damaged, leaking, or missing an item, share a photo with our support desk within 48 hours for a free instant replacement.",
    ],
  },
  privacy: {
    title: "Privacy & Payment Security",
    body: [
      "We collect only the name, mobile number, email, and delivery address required to ship your order and issue your invoice.",
      "Payments are encrypted through Razorpay—GENMED never stores card, UPI, or banking credentials.",
    ],
  },
  terms: {
    title: "Medical Notice & Terms",
    body: [
      "GENMED® First-Aid Kit is intended for basic first-aid response, minor cuts, wounds, sprains, and pain relief.",
      "Always consult a qualified physician for severe injuries or persistent medical conditions.",
    ],
  },
};

export default function HomePage() {
  const [qty, setQty] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [inventoryTab, setInventoryTab] = useState<KitCategory>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [faqInput, setFaqInput] = useState({ name: "", phone: "", question: "" });
  const [activePolicy, setActivePolicy] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<OrderSuccessDetails | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const pricing = calculatePrice(qty, "upi");
  const discountPct = Math.round(((PRODUCT.mrp - PRODUCT.unitPriceOnline) / PRODUCT.mrp) * 100);

  const filteredContents = useMemo(() => {
    if (inventoryTab === "all") return KIT_CONTENTS;
    return KIT_CONTENTS.filter((item) => item.category === inventoryTab);
  }, [inventoryTab]);

  // Load Razorpay Checkout script once
  useEffect(() => {
    const existing = document.getElementById("razorpay-checkout-js");
    if (existing) return;
    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  // Gallery auto-advance
  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % GALLERY_IMAGES.length);
    }, 5200);
    return () => clearInterval(interval);
  }, []);

  const jumpToBulk = () => {
    document.getElementById("bulk-order")?.scrollIntoView({ behavior: "smooth" });
  };

  const openCheckout = (presetQty?: number) => {
    if (presetQty) setQty(presetQty);
    setModalOpen(true);
  };

  const handleSupportWhatsApp = () => {
    const msg = `Hi GENMED Support, I have a question about the *${PRODUCT.name}*.`;
    window.open(
      `https://wa.me/${PRODUCT.whatsappNumber}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleFaqWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqInput.name || !faqInput.question) return;
    const msg = `Product Inquiry — ${PRODUCT.name}\nName: ${faqInput.name}\nMobile: ${faqInput.phone || "N/A"}\nQuestion: ${faqInput.question}`;
    window.open(
      `https://wa.me/${PRODUCT.whatsappNumber}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setFaqInput({ name: "", phone: "", question: "" });
  };

  const handleCopySummary = async () => {
    if (!successInfo) return;
    try {
      await navigator.clipboard.writeText(successInfo.whatsappMessage);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F4F9FB] text-[#112233] overflow-x-clip">
      {/* Top Smooth Horizontal Auto-Scroll Green Announcement Bar */}
      <div className="bg-[#0B8F2E] text-white text-[11px] sm:text-xs font-bold py-2 overflow-hidden">
        <div className="marquee-track flex items-center">
          {[...TOP_BAR_MESSAGES, ...TOP_BAR_MESSAGES].map((msg, i) => (
            <span
              key={i}
              className="inline-flex items-center whitespace-nowrap shrink-0 px-6 sm:px-8"
            >
              <span>{msg}</span>
              <span className="ml-6 sm:ml-8 text-[#FEF08A]/80" aria-hidden="true">
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Header with Official GENMED® Logo */}
      <header className="sticky top-0 z-40 bg-white/96 backdrop-blur-md border-b border-[#D7E6EC] shadow-[0_2px_10px_rgba(17,34,51,0.03)]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <a href="#top" className="shrink-0">
            <BrandLogo />
          </a>

          <nav className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13px] font-semibold text-slate-600">
            <a href="#compare" className="hover:text-[#0B8F2E] transition-colors">
              Why GENMED
            </a>
            <a href="#inventory" className="hover:text-[#0B8F2E] transition-colors">
              Kit Contents
            </a>
            <a href="#tiers" className="hover:text-[#0B8F2E] transition-colors">
              Pack Savings
            </a>
            <a href="#reviews" className="hover:text-[#0B8F2E] transition-colors">
              Reviews
            </a>
            <a href="#bulk-order" className="hover:text-[#0B8F2E] transition-colors">
              Bulk Orders
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={jumpToBulk}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D7E6EC] bg-[#F4F9FB] text-[#112233] hover:border-[#0B8F2E] hover:text-[#0B8F2E] text-xs font-bold transition-colors cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Bulk</span>
            </button>
            <button
              onClick={() => openCheckout()}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-[#0B8F2E] hover:bg-[#087023] active:scale-[0.98] text-white text-xs sm:text-[13px] font-extrabold shadow-sm transition-all cursor-pointer tabular-nums"
            >
              <span>Order Now</span>
              <span className="hidden sm:inline text-[#DCFCE7]">• ₹{pricing.grandTotal}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* === HERO: Flagship Direct-Ad GENMED® First-Aid Kit Showcase === */}
        <section className="relative genmed-hero-bg clinical-grid border-b border-[#D7E6EC] overflow-hidden">
          <FlyingKitesBg />
          <div className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-14">
            <div className="grid lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-12 items-start">
              {/* LEFT: Clean Spotlight Gallery (sticky on desktop) */}
              <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3.5 min-w-0">
                <div className="relative aspect-[4/3] sm:aspect-[16/12] lg:aspect-[5/4] rounded-3xl overflow-hidden bg-white border border-[#DCE8EC] shadow-[0_20px_56px_rgba(17,34,51,0.09)]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={GALLERY_IMAGES[slideIdx].src}
                      src={GALLERY_IMAGES[slideIdx].src}
                      alt={GALLERY_IMAGES[slideIdx].alt}
                      initial={{ opacity: 0.3, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.3 }}
                      transition={{ duration: 0.28 }}
                      className="w-full h-full object-contain bg-white p-2 sm:p-4"
                    />
                  </AnimatePresence>

                  {/* Single Clean Discount Pill */}
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#D61F26] text-white text-[10.5px] sm:text-xs font-black tracking-wide shadow-md">
                    {discountPct}% OFF
                  </span>

                  {/* Subtle Top-Right 10-in-1 Tag */}
                  <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#112233]/88 backdrop-blur text-white text-[10px] sm:text-[11px] font-bold tracking-wide">
                    10-in-1 Box
                  </span>

                  {/* Sleek Prev/Next Arrows */}
                  <button
                    onClick={() =>
                      setSlideIdx(
                        (prev) => (prev - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-slate-200/80 shadow-md flex items-center justify-center cursor-pointer transition-all hover:scale-105"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#112233]" />
                  </button>
                  <button
                    onClick={() => setSlideIdx((prev) => (prev + 1) % GALLERY_IMAGES.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-slate-200/80 shadow-md flex items-center justify-center cursor-pointer transition-all hover:scale-105"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-4 h-4 text-[#112233]" />
                  </button>

                  {/* Subtle Indicator Dots */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#112233]/65 backdrop-blur-sm">
                    {GALLERY_IMAGES.map((img, i) => (
                      <button
                        key={img.src}
                        onClick={() => setSlideIdx(i)}
                        aria-label={`View ${img.caption}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          slideIdx === i ? "w-5 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Clean 3-Thumb Selector */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  {GALLERY_IMAGES.map((img, i) => (
                    <button
                      key={img.src}
                      onClick={() => setSlideIdx(i)}
                      className={`group rounded-2xl overflow-hidden border transition-all cursor-pointer bg-white p-1 ${
                        slideIdx === i
                          ? "border-[#0B8F2E] ring-2 ring-[#0B8F2E]/20 shadow-sm"
                          : "border-[#DCE8EC] opacity-80 hover:opacity-100 hover:border-[#0B8F2E]/50"
                      }`}
                    >
                      <div className="aspect-[4/3] overflow-hidden rounded-xl bg-white">
                        <img
                          src={img.src}
                          alt={img.alt}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <p
                        className={`pt-1.5 pb-0.5 text-[9.5px] sm:text-[10.5px] font-bold truncate text-center ${
                          slideIdx === i ? "text-[#0B8F2E]" : "text-slate-600"
                        }`}
                      >
                        {img.caption}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Clean Compact Contents Line */}
                <div className="hidden sm:flex items-center justify-center flex-wrap gap-x-2.5 gap-y-1 text-[11px] font-semibold text-slate-600 pt-1">
                  <span className="text-[#0B8F2E] font-extrabold uppercase tracking-wider text-[10px]">
                    Inside:
                  </span>
                  <span>Pain Relief Gel (30g)</span>
                  <span className="text-slate-300">•</span>
                  <span>Povidone-Iodine (15g)</span>
                  <span className="text-slate-300">•</span>
                  <span>Antiseptic (100 ml)</span>
                  <span className="text-slate-300">•</span>
                  <span>Bandage Strips (10 pcs)</span>
                  <span className="text-slate-300">•</span>
                  <span>Cotton, Tape &amp; Scissors</span>
                </div>
              </div>

              {/* RIGHT: Flagship Buy Panel */}
              <div className="lg:col-span-6 space-y-5 min-w-0">
                <div className="space-y-3">
                  {/* Single Crisp Meta Row */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDECEC] border border-[#F8C6C8] text-[#D61F26]">
                      <Sparkles className="w-3 h-3" />
                      {PRODUCT.hindiTagline}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#112233]">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      4.9 <span className="text-slate-500 font-medium">(2,400+)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#0B8F2E]">
                      <span className="w-2 h-2 rounded-full bg-[#0B8F2E] animate-pulse" />
                      In Stock
                    </span>
                  </div>

                  {/* Hero Heading */}
                  <h1 className="text-[28px] sm:text-4xl lg:text-[44px] font-black tracking-tight text-[#112233] leading-[1.08] font-display">
                    <span className="text-[#0B8F2E]">GENMED®</span>{" "}
                    <span>FIRST-AID KIT</span>
                  </h1>

                  <p className="text-[13.5px] sm:text-base text-slate-600 leading-relaxed max-w-xl">
                    10 essential pharmacy-grade items inside a clear snap-lock box —{" "}
                    <strong className="text-[#112233]">
                      Ready For Uttarayan, Home, Office, Car, Travel, Warehouse, Textile Unit, Industry, Construction Site Etc...
                    </strong>
                  </p>
                </div>

                {/* Unified Two-Tone Checkout Card */}
                <div className="bg-white border border-[#CBE0D1] rounded-3xl shadow-[0_20px_52px_rgba(11,143,46,0.1)] overflow-hidden">
                  {/* Top Soft-Mint Price Header */}
                  <div className="bg-gradient-to-r from-[#EFFAF2] via-[#F5FBF7] to-[#EEF6F9] px-5 sm:px-6 py-4 border-b border-[#DCECE0] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#0B8F2E]">
                        Special Offer • {qty} {qty === 1 ? "Kit" : "Kits"}
                      </p>
                      <div className="flex items-baseline gap-2.5 mt-0.5 tabular-nums flex-wrap">
                        <span className="text-3xl sm:text-[40px] font-black text-[#112233] font-display leading-none">
                          ₹{pricing.grandTotal.toLocaleString("en-IN")}
                        </span>
                        <span className="text-sm sm:text-base text-slate-400 line-through font-semibold">
                          ₹{pricing.mrpTotal.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1 tabular-nums">
                        ₹{pricing.perKitPrice}/kit • All taxes &amp; FREE delivery included
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="px-3 py-1.5 rounded-xl bg-[#D61F26] text-white text-xs sm:text-[13px] font-black tabular-nums shadow-sm whitespace-nowrap">
                        Save ₹{pricing.savingsVsMrp.toLocaleString("en-IN")}
                      </span>
                      {pricing.discountPercent > 0 && (
                        <span className="text-[10.5px] font-extrabold text-[#0B8F2E] whitespace-nowrap">
                          Extra {pricing.discountPercent}% Pack Off
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 space-y-5">
                    {/* Quantity Stepper + Pack Grid */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-slate-600">
                          Choose Quantity
                        </span>
                        <div className="flex items-center gap-1 bg-[#F4F9FB] border border-[#DCE8EC] rounded-xl p-1">
                          <button
                            onClick={() => setQty((q) => Math.max(1, q - 1))}
                            className="w-8 h-8 rounded-lg bg-white hover:bg-[#EAF7EE] flex items-center justify-center text-[#112233] shadow-2xs cursor-pointer transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-9 text-center font-black text-sm tabular-nums text-[#112233]">
                            {qty}
                          </span>
                          <button
                            onClick={() => setQty((q) => Math.min(PRODUCT.maxRegularQty, q + 1))}
                            className="w-8 h-8 rounded-lg bg-white hover:bg-[#EAF7EE] flex items-center justify-center text-[#112233] shadow-2xs cursor-pointer transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {[
                          { n: 1, label: "1 Kit", badge: `₹${PRODUCT.unitPriceOnline}`, tag: "" },
                          { n: 2, label: "Buy 2", badge: "2% OFF", tag: "" },
                          { n: 3, label: "Buy 3", badge: "4% OFF", tag: "POPULAR" },
                          { n: 5, label: "Buy 5", badge: "5% OFF", tag: "" },
                          { n: 10, label: "Buy 10", badge: "7% OFF", tag: "" },
                          { n: 20, label: "Buy 20", badge: "10% OFF", tag: "BEST" },
                        ].map((item) => {
                          const active = qty === item.n;
                          return (
                            <button
                              key={item.n}
                              onClick={() => setQty(item.n)}
                              className={`relative pt-2.5 pb-2 px-1 rounded-xl border text-center transition-all cursor-pointer min-h-[56px] flex flex-col items-center justify-center ${
                                active
                                  ? "border-[#0B8F2E] bg-[#0B8F2E] text-white shadow-md shadow-[#0B8F2E]/20"
                                  : "border-slate-200 bg-[#F9FCFD] hover:bg-white hover:border-[#0B8F2E]/60 text-[#112233]"
                              }`}
                            >
                              {item.tag && (
                                <span
                                  className={`absolute -top-2 px-1.5 py-[1px] rounded-full text-[8px] font-black tracking-wide ${
                                    item.tag === "POPULAR"
                                      ? "bg-[#D61F26] text-white"
                                      : "bg-[#112233] text-[#4ADE80]"
                                  }`}
                                >
                                  {item.tag}
                                </span>
                              )}
                              <span className="text-[11px] sm:text-xs font-extrabold leading-tight">
                                {item.label}
                              </span>
                              <span
                                className={`text-[10px] font-bold mt-0.5 tabular-nums ${
                                  active
                                    ? "text-[#FEF08A]"
                                    : item.n > 1
                                    ? "text-[#0B8F2E]"
                                    : "text-slate-500"
                                }`}
                              >
                                {item.badge}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Primary CTA */}
                    <div className="space-y-3">
                      <button
                        onClick={() => openCheckout()}
                        className="w-full py-4 px-6 rounded-2xl bg-[#0B8F2E] hover:bg-[#087023] active:scale-[0.99] text-white font-black text-base btn-genmed-cta flex items-center justify-center gap-2.5 transition-all cursor-pointer tabular-nums"
                      >
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Order Now — ₹{pricing.grandTotal.toLocaleString("en-IN")}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>

                      {/* Clean Flow Line */}
                      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1 text-[#112233]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#0B8F2E]" />
                          Razorpay Secured
                        </span>
                        <span className="text-slate-300">→</span>
                        <span className="inline-flex items-center gap-1 text-[#0B8F2E]">
                          <WhatsAppIcon className="w-3.5 h-3.5" />
                          WhatsApp Confirmation
                        </span>
                        <span className="text-slate-300 hidden sm:inline">•</span>
                        <span className="hidden sm:inline-flex items-center gap-1 text-slate-600">
                          <FileDown className="w-3.5 h-3.5 text-[#D61F26]" />
                          PDF Bill
                        </span>
                      </div>
                    </div>

                    {/* Subtle Bulk Footer */}
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 text-[11.5px]">
                      <span className="text-slate-500">Clinics, schools &amp; offices (20+ kits)</span>
                      <button
                        onClick={jumpToBulk}
                        className="inline-flex items-center gap-1 font-extrabold text-[#D61F26] hover:text-[#B0161C] cursor-pointer"
                      >
                        <Building2 className="w-3.5 h-3.5" />
                        <span>GST Bulk Quote →</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Polished 2-Column Trust Cards */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {[
                    {
                      icon: BadgeCheck,
                      tag: "Verified Quality",
                      title: "ISO 9001:2015",
                      sub: "Certified Company",
                    },
                    {
                      icon: Truck,
                      tag: "Pan-India Shipping",
                      title: "Free Delivery",
                      sub: "3–5 Business Days",
                    },
                  ].map((b) => (
                    <div
                      key={b.title}
                      className="flex items-center gap-2.5 sm:gap-3.5 p-3 sm:p-4 rounded-2xl bg-white border border-[#CBE0D1] shadow-[0_4px_16px_rgba(11,143,46,0.06)] hover:border-[#0B8F2E]/60 transition-colors"
                    >
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#EAF7EE] ring-1 ring-[#BBF7D0] text-[#0B8F2E] flex items-center justify-center shrink-0">
                        <b.icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                      </div>
                      <div className="leading-tight min-w-0">
                        <span className="hidden sm:block text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#0B8F2E]">
                          {b.tag}
                        </span>
                        <p className="text-xs sm:text-[14px] font-extrabold text-[#112233] sm:mt-0.5 leading-snug">
                          {b.title}
                        </p>
                        <p className="text-[10.5px] sm:text-[11.5px] font-medium text-slate-500 mt-0.5">
                          {b.sub}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* === Brand Metrics Strip === */}
        <section className="bg-[#112233] text-white border-b-4 border-[#D61F26]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:divide-x divide-white/15">
            {[
              { value: "10-in-1", label: "Complete Branded Kit Essentials" },
              { value: "ISO 9001", label: "Certified GENMED Shoppes Pvt. Ltd." },
              { value: "24 hrs", label: "Fast Dispatch Across India" },
              { value: "12,400+", label: "Homes, Cars & Clinics Equipped" },
            ].map((stat, i) => (
              <div key={stat.label} className={i > 0 ? "lg:pl-8" : ""}>
                <p className="text-xl sm:text-3xl font-black tracking-tight text-[#4ADE80] font-display tabular-nums">
                  {stat.value}
                </p>
                <p className="text-[11px] sm:text-xs text-slate-200 mt-0.5 sm:mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* === Uttarayan (Makar Sankranti) Special Safety Section === */}
        <section
          id="uttarayan"
          className="py-12 sm:py-16 bg-gradient-to-br from-[#FFF9EB] via-[#FFFFFF] to-[#EEF8F2] border-b border-[#EFE0B8] relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#F59E0B]/12 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#0B8F2E]/10 blur-3xl" />

          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              {/* Left: Festive Uttarayan Rooftop Photo */}
              <div className="lg:col-span-6 min-w-0">
                <div className="relative rounded-3xl overflow-hidden border-2 border-white shadow-[0_20px_52px_rgba(17,34,51,0.12)] ring-1 ring-[#EFE0B8] bg-white">
                  <img
                    src="/images/uttarayan-kit.jpg"
                    alt="Transparent First-Aid Kit with wooden firki spools and colorful kites on a sunny Gujarat terrace during Uttarayan"
                    className="w-full h-auto object-cover aspect-[16/10] sm:aspect-[16/9]"
                  />
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D97706] text-white text-[10.5px] sm:text-xs font-extrabold uppercase tracking-wider shadow-md">
                    <Sparkles className="w-3.5 h-3.5" />
                    Uttarayan Special
                  </span>
                  <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-white/92 backdrop-blur-md border border-white rounded-2xl px-3.5 py-2.5 shadow-sm flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-extrabold text-[#112233] truncate">
                        Terrace Safety Essential
                      </p>
                      <p className="text-[10.5px] sm:text-[11px] text-slate-600 truncate">
                        Keep right beside your firki &amp; kites
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#0B8F2E] text-white text-[10.5px] font-black tabular-nums">
                      ₹{PRODUCT.unitPriceOnline}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: High-Converting Festive Copy & Actions */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-5 min-w-0">
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em]">
                    Makar Sankranti • Safety First
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] font-display leading-[1.12]">
                    Keep Your Terrace Safe This{" "}
                    <span className="text-[#D97706]">Uttarayan!</span>
                  </h2>
                  <p className="text-[13px] sm:text-[15px] text-slate-600 leading-relaxed">
                    Celebrate kite flying without worry. From sharp{" "}
                    <strong className="text-[#112233]">manja finger cuts</strong> to rooftop scrapes
                    and muscle sprains, have the complete{" "}
                    <strong className="text-[#0B8F2E]">10-in-1 GENMED® First-Aid Kit</strong> within
                    arm&apos;s reach.
                  </p>
                </div>

                {/* 3 Practical Uttarayan Highlights */}
                <div className="space-y-2.5">
                  {[
                    {
                      icon: Droplets,
                      title: "Instant Manja & Finger Cut Care",
                      desc: "Antiseptic Solution (100 ml), Povidone-Iodine (15g) & 10 Bandage Strips.",
                      tone: "bg-[#FDECEC] text-[#D61F26]",
                    },
                    {
                      icon: HeartPulse,
                      title: "Rooftop Sprains & Shoulder Pain",
                      desc: "Pain Relief Gel (30g Tube) & Roll Bandage for quick soothing relief.",
                      tone: "bg-[#FEF3C7] text-[#B45309]",
                    },
                    {
                      icon: Bandage,
                      title: "Easy to Keep on Every Terrace",
                      desc: "Buy 2 (2% Off) or Buy 3 (4% Off) for family, friends & society rooftops.",
                      tone: "bg-[#EAF7EE] text-[#0B8F2E]",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 p-3 sm:p-3.5 rounded-2xl bg-white border border-[#EFE0B8]/80 shadow-2xs"
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}
                      >
                        <item.icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] sm:text-sm font-extrabold text-[#112233] leading-snug">
                          {item.title}
                        </p>
                        <p className="text-[11.5px] sm:text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Direct CTAs */}
                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-1">
                  <button
                    onClick={() => openCheckout()}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] active:scale-[0.99] text-white font-extrabold text-sm btn-genmed-cta transition-all cursor-pointer tabular-nums"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Order for Uttarayan — ₹{pricing.grandTotal}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <button
                    onClick={() => openCheckout(2)}
                    className="inline-flex items-center justify-center gap-1.5 py-3.5 px-5 rounded-xl bg-white border-2 border-[#F59E0B]/60 hover:border-[#D97706] text-[#92400E] font-extrabold text-sm transition-all cursor-pointer tabular-nums"
                  >
                    <span>Buy 2 Pack — ₹{calculatePrice(2, "upi").grandTotal}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* === Real Inside-the-Box Kit Manifest === */}
        <section id="inventory" className="py-12 sm:py-20 bg-white border-b border-[#D7E6EC]">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 sm:mb-10">
              <div className="max-w-2xl">
                <p className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0B8F2E]">
                  Exact Box Contents
                </p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] mt-1 font-display">
                  Every Item Inside Your GENMED® Box
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                  No filler junk—every slot holds a practical, everyday Indian medical essential.
                </p>
              </div>

              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
                {INVENTORY_TABS.map((tab) => {
                  const active = inventoryTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setInventoryTab(tab.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border whitespace-nowrap shrink-0 ${
                        active
                          ? "bg-[#0B8F2E] text-white border-[#0B8F2E]"
                          : "bg-[#F4F9FB] text-slate-600 border-[#D7E6EC] hover:border-[#0B8F2E] hover:text-[#0B8F2E]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Open + Closed Real Photo + Specs */}
              <div className="lg:col-span-5 space-y-4 sm:space-y-5">
                <div className="rounded-2xl overflow-hidden border border-[#D7E6EC] bg-white shadow-xs p-2">
                  <img
                    src="/images/genmed-closed-open.jpg"
                    alt="Closed and Open view of GENMED First-Aid Kit showing all real contents"
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
                <div className="rounded-2xl border border-[#D7E6EC] bg-[#F4F9FB] p-4 sm:p-5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#112233] mb-2.5">
                    Product Specifications
                  </p>
                  <div className="divide-y divide-[#DCE8EC] text-xs">
                    {KIT_SPECS.map((spec) => (
                      <div key={spec.label} className="flex items-center justify-between py-2 gap-3">
                        <span className="text-slate-500">{spec.label}</span>
                        <span className="font-bold text-[#112233] text-right font-mono">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Real Kit Items Cards */}
              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-3">
                {filteredContents.map((item) => (
                  <div
                    key={item.name}
                    className={`p-4 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                      item.highlight
                        ? "bg-[#F9FCF9] border-[#B7DFC2] hover:border-[#0B8F2E]"
                        : "bg-[#F4F9FB]/60 border-[#D7E6EC] hover:border-[#0B8F2E]/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-[#0B8F2E] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <h3 className="text-[13px] sm:text-sm font-extrabold text-[#112233] leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-[11.5px] sm:text-xs text-slate-600 mt-1 leading-relaxed">
                            {item.purpose}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-white border border-[#D7E6EC] text-[#112233] text-[10.5px] font-mono font-bold whitespace-nowrap shrink-0">
                        {item.qty}
                      </span>
                    </div>
                    <div className="pl-6">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.highlight
                            ? "bg-[#D61F26]/10 text-[#D61F26]"
                            : "bg-[#EAF7EE] text-[#0B8F2E]"
                        }`}
                      >
                        {item.brandTag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* === Why Choose GENMED® Over Loose Items (Versus Showcase) === */}
        <section
          id="compare"
          className="py-14 sm:py-20 bg-gradient-to-b from-[#EEF6F9] via-[#F4F9FB] to-white border-b border-[#D7E6EC] relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-24 left-1/4 w-72 h-72 rounded-full bg-[#0B8F2E]/8 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-1/4 w-72 h-72 rounded-full bg-[#D61F26]/6 blur-3xl" />

          <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDECEC] border border-[#F8C6C8] text-[#D61F26] text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em]">
                Honest Side-by-Side Comparison
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] mt-2.5 font-display leading-tight">
                Why Choose <span className="text-[#0B8F2E]">GENMED®</span> Over Loose Items
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2">
                Stop spending extra buying scattered items from different counters. One certified
                box gives you everything ready when seconds matter.
              </p>
            </div>

            {/* Dual Versus Cards + Center VS Badge */}
            <div className="relative grid md:grid-cols-2 gap-5 md:gap-7 items-stretch">
              {/* Floating VS Badge (Desktop) */}
              <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-[#112233] text-white font-display font-black text-sm items-center justify-center shadow-xl ring-4 ring-[#F4F9FB]">
                VS
              </div>

              {/* WINNER CARD: GENMED® */}
              <div className="relative bg-white rounded-3xl border-2 border-[#0B8F2E] shadow-[0_18px_48px_rgba(11,143,46,0.14)] overflow-hidden flex flex-col">
                {/* Top Green Accent Ribbon */}
                <div className="bg-gradient-to-r from-[#0B8F2E] to-[#0E9F36] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src="/images/genmed-open.jpg"
                      alt="GENMED First-Aid Kit"
                      className="w-12 h-12 rounded-xl object-cover bg-white p-0.5 border border-white/40 shadow-sm shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/20 text-[#FEF08A] text-[9.5px] font-extrabold uppercase tracking-wider">
                        <BadgeCheck className="w-3 h-3" />
                        Recommended Choice
                      </span>
                      <h3 className="text-base sm:text-lg font-black font-display truncate mt-0.5">
                        GENMED® First-Aid Kit
                      </h3>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-xl sm:text-2xl font-black font-display leading-none">
                      ₹{pricing.grandTotal}
                    </p>
                    <p className="text-[10px] text-[#DCFCE7] line-through mt-0.5">
                      ₹{pricing.mrpTotal}
                    </p>
                  </div>
                </div>

                {/* Winner Points */}
                <div className="p-5 sm:p-6 flex-1 space-y-3.5">
                  {GENMED_ADVANTAGES.map((item) => (
                    <div key={item.title} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#EAF7EE] text-[#0B8F2E] flex items-center justify-center shrink-0 mt-0.5 ring-1 ring-[#BBF7D0]">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] sm:text-sm font-extrabold text-[#112233] leading-snug">
                          {item.title}
                        </p>
                        <p className="text-[11.5px] sm:text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Card Footer CTA */}
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2">
                  <button
                    onClick={() => openCheckout()}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] active:scale-[0.99] text-white font-extrabold text-sm sm:text-[15px] btn-genmed-cta flex items-center justify-center gap-2 transition-all cursor-pointer tabular-nums"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Order GENMED® Kit — ₹{pricing.grandTotal}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <p className="text-center text-[11px] font-semibold text-[#0B8F2E] mt-2">
                    FREE Pan-India Delivery • Instant Razorpay → WhatsApp Order
                  </p>
                </div>
              </div>

              {/* Mobile VS Pill Divider */}
              <div className="flex md:hidden items-center justify-center -my-2 z-10">
                <span className="px-4 py-1 rounded-full bg-[#112233] text-white font-display font-black text-xs shadow-md ring-4 ring-[#F4F9FB]">
                  VS
                </span>
              </div>

              {/* MUTED CARD: ORDINARY LOOSE ITEMS */}
              <div className="bg-slate-50/90 rounded-3xl border border-slate-200 overflow-hidden flex flex-col">
                {/* Muted Header */}
                <div className="bg-slate-200/80 text-slate-700 px-5 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-slate-200">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-300/70 text-slate-500 flex items-center justify-center shrink-0">
                      <XCircle className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-300/80 text-slate-600 text-[9.5px] font-bold uppercase tracking-wider">
                        Not Recommended
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold font-display text-slate-700 truncate mt-0.5">
                        Ordinary Loose Items
                      </h3>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-base sm:text-lg font-extrabold text-slate-600 leading-none">
                      ₹400–500
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">bought separately</p>
                  </div>
                </div>

                {/* Drawback Points */}
                <div className="p-5 sm:p-6 flex-1 space-y-3.5">
                  {LOOSE_DRAWBACKS.map((item) => (
                    <div key={item.title} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FDECEC] text-[#D61F26]/75 flex items-center justify-center shrink-0 mt-0.5 ring-1 ring-[#F8C6C8]">
                        <X className="w-3.5 h-3.5 stroke-[2.8]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] sm:text-sm font-bold text-slate-700 leading-snug">
                          {item.title}
                        </p>
                        <p className="text-[11.5px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Warning Callout */}
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2">
                  <div className="rounded-xl bg-white border border-slate-200 px-4 py-3.5 flex items-center gap-2.5 text-xs text-slate-600">
                    <AlertCircle className="w-4 h-4 text-[#D61F26] shrink-0" />
                    <span>
                      Loose items cost more time, extra trips &amp; offer zero hygiene seal or
                      replacement guarantee.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Summary Proof Strip */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              {[
                { label: `Save ₹${PRODUCT.mrp - PRODUCT.unitPriceOnline}+ vs MRP`, sub: PRODUCT.hindiTagline },
                { label: "10 Real Essentials, 1 Hard Box", sub: "Zero filler items inside" },
                { label: "ISO 9001:2015 Certified", sub: "GENMED Shoppes Pvt. Ltd." },
              ].map((chip) => (
                <div
                  key={chip.label}
                  className="bg-white border border-[#D7E6EC] rounded-xl px-4 py-3 shadow-2xs"
                >
                  <p className="text-xs sm:text-[13px] font-extrabold text-[#112233]">{chip.label}</p>
                  <p className="text-[11px] font-semibold text-[#0B8F2E] mt-0.5">{chip.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* === How to Use Your GENMED Kit === */}
        <section className="py-12 sm:py-16 bg-white border-b border-[#D7E6EC]">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
              <p className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0B8F2E]">
                Quick Care Reference
              </p>
              <h2 className="text-xl sm:text-3xl font-black text-[#112233] mt-1 font-display">
                Ready for Everyday Injuries &amp; Pain Relief
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {QUICK_CARE_PROTOCOL.map((p) => (
                <div
                  key={p.step}
                  className="bg-[#F4F9FB] rounded-2xl p-5 sm:p-6 border border-[#D7E6EC] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#D7E6EC] text-[#D61F26] flex items-center justify-center">
                      <p.icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-[11px] font-bold text-[#0B8F2E]">
                      STEP {p.step}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#112233]">{p.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{p.action}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* === Multi-Pack Pricing Matrix === */}
        <section id="tiers" className="py-12 sm:py-20 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
            <div>
              <p className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#D61F26]">
                {PRODUCT.hindiTagline} • Bundle &amp; Save
              </p>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] mt-1 font-display">
                Multi-Pack Savings for Home &amp; Work
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md">
              Tap any pack to jump directly to checkout with discounts applied automatically.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5">
            {QTY_TIERS.map((tier) => {
              const samplePrice = calculatePrice(tier.minQty, "upi");
              const isPopular = tier.badge === "Popular";
              return (
                <button
                  key={tier.label}
                  onClick={() => openCheckout(tier.minQty)}
                  className={`relative text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between bg-white ${
                    isPopular
                      ? "border-[#D61F26] ring-1 ring-[#D61F26] shadow-md"
                      : "border-[#D7E6EC] hover:border-[#0B8F2E] hover:shadow-md"
                  }`}
                >
                  {tier.badge && (
                    <span
                      className={`absolute -top-2.5 left-3 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide whitespace-nowrap ${
                        isPopular ? "bg-[#D61F26] text-white" : "bg-[#0B8F2E] text-white"
                      }`}
                    >
                      {tier.badge}
                    </span>
                  )}
                  <div className="pt-1">
                    <div className="text-xs sm:text-sm font-extrabold text-[#112233]">
                      {tier.label}
                    </div>
                    <div className="text-[10.5px] text-slate-500 mt-0.5">{tier.useCase}</div>
                    <div className="text-2xl font-black text-[#112233] mt-3 font-display tabular-nums">
                      ₹{samplePrice.perKitPrice}
                    </div>
                    <div className="text-[10.5px] text-slate-500 tabular-nums">
                      per kit • ₹{samplePrice.grandTotal.toLocaleString("en-IN")} total
                    </div>
                  </div>
                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-extrabold gap-1">
                    <span
                      className={tier.discountPercent > 0 ? "text-[#0B8F2E]" : "text-slate-500"}
                    >
                      {tier.discountPercent > 0 ? `${tier.discountPercent}% Off` : "Base"}
                    </span>
                    <span className={isPopular ? "text-[#D61F26]" : "text-[#0B8F2E]"}>Order →</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bulk / Custom Strip Underneath */}
          <div className="mt-4 rounded-2xl bg-[#112233] text-white px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-center sm:text-left">
              <p className="text-sm font-extrabold text-white">
                Need 20+ Kits for Clinics, Schools, Offices or Fleets?
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                Get a formal GST wholesale quotation directly from our B2B desk.
              </p>
            </div>
            <button
              onClick={jumpToBulk}
              className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>Request Bulk Quote →</span>
            </button>
          </div>
        </section>

        {/* === Built for Every Environment (Visual Lifestyle Cards) === */}
        <section className="py-12 sm:py-20 bg-white border-y border-[#D7E6EC]">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0B8F2E]">
                Everyday Protection
              </p>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] mt-1 font-display">
                Keep One Wherever Life Happens
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2">
                Compact, clear, and ready to grab — designed for every space you care about.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[
                {
                  icon: HomeIcon,
                  img: "/images/usecase-home.jpg",
                  alt: "Transparent First-Aid Kit on a sunlit home kitchen countertop",
                  tag: "Home",
                  title: "Home & Family Kitchen",
                  desc: "Instant access to Antiseptic Solution, Povidone-Iodine, Bandage Strips & cotton wool for daily family care.",
                },
                {
                  icon: Car,
                  img: "/images/usecase-car.jpg",
                  alt: "Transparent First-Aid Kit inside a clean SUV trunk organizer",
                  tag: "Vehicle",
                  title: "Cars, Bikes & Fleets",
                  desc: "Compact transparent hard-shell box stays sealed & dust-free in gloveboxes and boots.",
                },
                {
                  icon: Compass,
                  img: "/images/usecase-travel.jpg",
                  alt: "Transparent First-Aid Kit beside a backpack and water bottle outdoors",
                  tag: "Outdoor",
                  title: "Travel & Outdoor Trips",
                  desc: "Carry Pain Relief Gel (30g) & Roll Bandage on every highway drive or trek.",
                },
                {
                  icon: Briefcase,
                  img: "/images/usecase-office.jpg",
                  alt: "Transparent First-Aid Kit on a modern office or clinic desk",
                  tag: "Work",
                  title: "Shops, Offices & Schools",
                  desc: "Professional GENMED® ISO-certified kit ideal for staff safety & compliance.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="group rounded-2xl bg-[#F4F9FB] border border-[#D7E6EC] hover:border-[#0B8F2E]/60 hover:shadow-lg transition-all overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-white">
                    <img
                      src={card.img}
                      alt={card.alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur border border-slate-200/80 text-[#0B8F2E] text-[10.5px] font-extrabold shadow-xs">
                      <card.icon className="w-3.5 h-3.5" />
                      {card.tag}
                    </span>
                  </div>
                  <div className="p-4 sm:p-5 space-y-1.5 flex-1">
                    <h3 className="font-extrabold text-[#112233] text-sm sm:text-base">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* === Real-Life First-Aid Scenarios Showcase === */}
        <section className="py-12 sm:py-18 bg-gradient-to-b from-[#F4F9FB] to-white border-b border-[#D7E6EC]">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0B8F2E]">
                Built For Every Emergency
              </p>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] mt-1 font-display">
                Preparedness Across Work, Home &amp; Festivals
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2">
                From construction sites and textile units to kitchen cuts, car travel, and Uttarayan kite flying — keep immediate care within arm&apos;s reach.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[
                {
                  src: "/images/usecases/construction-industrial.jpg",
                  alt: "First Aid Kit for Construction Sites and Industrial Workplaces",
                  label: "Construction & Industry",
                },
                {
                  src: "/images/usecases/office-factory-textile.jpg",
                  alt: "First Aid Kit for Office, Factory and Textile Unit",
                  label: "Office, Factory & Textile",
                },
                {
                  src: "/images/usecases/home-travel.jpg",
                  alt: "First Aid Kit for Home and Travel Safety",
                  label: "Home & Car Travel",
                },
                {
                  src: "/images/usecases/uttarayan-special.jpg",
                  alt: "Uttarayan Special First Aid Kit for Kite Flying Safety",
                  label: "Uttarayan Special",
                },
              ].map((poster) => (
                <div
                  key={poster.label}
                  className="group rounded-2xl bg-white border border-[#D7E6EC] hover:border-[#0B8F2E]/70 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-50">
                    <img
                      src={poster.src}
                      alt={poster.alt}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => openCheckout(qty)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B8F2E] hover:bg-[#087324] text-white font-bold text-sm shadow-lg shadow-[#0B8F2E]/20 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Order GENMED® First-Aid Kit — ₹{PRODUCT.unitPriceOnline}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* === Verified Reviews === */}
        <section id="reviews" className="py-12 sm:py-20 bg-[#F4F9FB]">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start mb-8 sm:mb-10">
              <div className="lg:col-span-7">
                <p className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0B8F2E]">
                  Verified Feedback
                </p>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] mt-1 font-display">
                  Trusted by Families, Clinics &amp; Fleets
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl">
                  Backed by {PRODUCT.businessName} — serving India with genuine, affordable
                  healthcare essentials ({PRODUCT.hindiTagline}).
                </p>
              </div>
              <div className="lg:col-span-5 bg-white border border-[#D7E6EC] rounded-2xl p-4 sm:p-5 flex items-center gap-4 sm:gap-5">
                <div className="text-center shrink-0 pr-4 border-r border-slate-100">
                  <div className="text-3xl sm:text-4xl font-black text-[#112233] font-display tabular-nums leading-none">
                    4.9
                  </div>
                  <div className="flex items-center justify-center gap-0.5 text-amber-500 mt-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                  <p className="text-[10.5px] text-slate-500 mt-1 font-medium">2,400+ orders</p>
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  {RATING_BREAKDOWN.map((row) => (
                    <div key={row.stars} className="flex items-center gap-2 text-[11px]">
                      <span className="font-bold text-slate-600 w-6 shrink-0 tabular-nums">
                        {row.stars}★
                      </span>
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0B8F2E] rounded-full"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-slate-500 w-8 text-right shrink-0 tabular-nums">
                        {row.pct}%
                      </span>
                    </div>
                  ))}
                  <div className="pt-1 flex items-center gap-1 text-[10.5px] font-bold text-[#0B8F2E]">
                    <Award className="w-3.5 h-3.5" />
                    <span>98% Would Reorder for Car &amp; Family</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Leave a Google Review + Social Bar */}
            <div className="mb-6 bg-white border border-[#CBE0D1] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="text-center sm:text-left">
                <p className="text-sm font-extrabold text-[#112233]">
                  Love your GENMED® Kit? Share your feedback!
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Leave a Google 5★ review &amp; stay connected for offers and updates.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                <a
                  href={PRODUCT.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] text-white text-xs font-extrabold shadow-xs transition-colors"
                >
                  <span className="w-4 h-4 rounded-full bg-white inline-flex items-center justify-center shrink-0">
                    <GoogleIcon className="w-3 h-3" />
                  </span>
                  <span>Google 5★ Review</span>
                </a>
                <a
                  href={PRODUCT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] text-[#BE185D] hover:bg-[#FCE7F3] text-xs font-bold transition-colors"
                >
                  <InstagramIcon className="w-3.5 h-3.5" />
                  <span>Instagram</span>
                </a>
                <a
                  href={PRODUCT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] hover:bg-[#DBEAFE] text-xs font-bold transition-colors"
                >
                  <FacebookIcon className="w-3.5 h-3.5" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {REVIEWS.map((r) => (
                <div
                  key={r.name}
                  className="bg-white p-5 sm:p-6 rounded-2xl border border-[#D7E6EC] shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex gap-0.5 text-amber-500">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-[#0B8F2E] bg-[#EAF7EE] border border-[#BBF7D0] px-2 py-0.5 rounded-full whitespace-nowrap">
                        Verified Order
                      </span>
                    </div>
                    <p className="text-[13px] sm:text-sm text-slate-700 leading-relaxed">
                      &ldquo;{r.text}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-extrabold text-[#112233]">{r.name}</p>
                    <p className="text-[11px] text-slate-500">{r.city}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* === Mid-Page High-Converting Ad CTA Banner === */}
        <section className="py-10 sm:py-14 bg-white border-y border-[#D7E6EC]">
          <div className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-gradient-to-br from-[#0B8F2E] via-[#097B27] to-[#112233] text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="text-center md:text-left space-y-2 max-w-xl">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[#FEF08A] text-[10.5px] font-extrabold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  {PRODUCT.hindiTagline} • Ready to Ship Today
                </span>
                <h2 className="text-xl sm:text-3xl font-black tracking-tight font-display leading-tight">
                  Order Your Genuine GENMED® First-Aid Kit
                </h2>
                <p className="text-xs sm:text-sm text-[#DCFCE7]">
                  ₹{pricing.grandTotal} total (Save ₹{pricing.savingsVsMrp} vs MRP) • FREE delivery
                  • Instant Razorpay → WhatsApp order confirmation.
                </p>
              </div>
              <button
                onClick={() => openCheckout()}
                className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white hover:bg-[#EAF7EE] text-[#112233] font-black text-sm sm:text-base shadow-lg transition-all cursor-pointer tabular-nums"
              >
                <Lock className="w-4 h-4 text-[#0B8F2E]" />
                <span>Order Now — ₹{pricing.grandTotal}</span>
                <ArrowRight className="w-4 h-4 text-[#D61F26]" />
              </button>
            </div>
          </div>
        </section>

        {/* === Institutional Bulk Order Section === */}
        <BulkOrderSection />

        {/* === FAQ + Support Desk === */}
        <section id="faq" className="py-12 sm:py-20 max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10">
            <p className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0B8F2E]">
              Help Center
            </p>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] mt-1 font-display">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-2.5">
            {FAQS.map((item, idx) => (
              <div
                key={item.q}
                className="bg-white rounded-xl border border-[#D7E6EC] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-4 sm:px-5 py-3.5 sm:py-4 text-left font-bold text-[13px] sm:text-[15px] text-[#112233] cursor-pointer hover:bg-[#F9FCFD] transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#0B8F2E] shrink-0 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-4 sm:px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Support Inquiry Card */}
          <form
            onSubmit={handleFaqWhatsApp}
            className="mt-8 sm:mt-10 bg-white border border-[#D7E6EC] rounded-2xl p-4 sm:p-6 space-y-3.5 sm:space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF7EE] text-[#0B8F2E] flex items-center justify-center shrink-0">
                <Headset className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#112233] text-sm sm:text-base">
                  Have a question about the GENMED® kit?
                </h3>
                <p className="text-xs text-slate-500">
                  Message our customer care team directly on WhatsApp.
                </p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={faqInput.name}
                onChange={(e) => setFaqInput({ ...faqInput, name: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-[#F4F9FB] text-base sm:text-sm text-[#112233] focus:outline-none focus:ring-2 focus:ring-[#0B8F2E]/30 focus:border-[#0B8F2E]"
              />
              <input
                type="tel"
                inputMode="numeric"
                placeholder="Mobile Number (optional)"
                value={faqInput.phone}
                onChange={(e) => setFaqInput({ ...faqInput, phone: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-[#F4F9FB] text-base sm:text-sm text-[#112233] focus:outline-none focus:ring-2 focus:ring-[#0B8F2E]/30 focus:border-[#0B8F2E]"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Write your question here..."
                value={faqInput.question}
                onChange={(e) => setFaqInput({ ...faqInput, question: e.target.value })}
                className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-[#F4F9FB] text-base sm:text-sm text-[#112233] focus:outline-none focus:ring-2 focus:ring-[#0B8F2E]/30 focus:border-[#0B8F2E]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#112233] hover:bg-[#1D3550] text-white font-bold text-sm cursor-pointer transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-[#4ADE80]" />
                <span>Ask Support</span>
              </button>
            </div>
          </form>
        </section>
      </main>

      {/* Footer with GENMED® Logo & Official Links */}
      <footer className="bg-[#112233] text-slate-300 pt-10 sm:pt-12 pb-24 lg:pb-8 px-4 sm:px-6 lg:px-8 border-t-4 border-[#0B8F2E]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo dark showTagline />
            <p className="text-xs text-slate-300/85 leading-relaxed max-w-xs">
              {PRODUCT.certification} — Delivering genuine, affordable healthcare essentials &amp;
              complete First-Aid Kits across India.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold">
              <a
                href={PRODUCT.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-[#1877F2] text-white transition-colors"
                aria-label="Follow GENMED on Facebook"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
                <span>Facebook</span>
              </a>
              <a
                href={PRODUCT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-[#E1306C] text-white transition-colors"
                aria-label="Follow GENMED on Instagram"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </a>
              <a
                href={PRODUCT.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-[#0B8F2E] text-white transition-colors"
                aria-label="Leave a Google 5-star review for GENMED"
              >
                <span className="w-4 h-4 rounded-full bg-white inline-flex items-center justify-center shrink-0">
                  <GoogleIcon className="w-3 h-3" />
                </span>
                <span>Google Review</span>
              </a>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">
              Navigation
            </h4>
            <a href="#inventory" className="block text-slate-300/80 hover:text-white text-xs">
              Kit Contents (10-in-1)
            </a>
            <a href="#compare" className="block text-slate-300/80 hover:text-white text-xs">
              Why GENMED®
            </a>
            <a href="#tiers" className="block text-slate-300/80 hover:text-white text-xs">
              Multi-Pack Savings
            </a>
            <a href="#bulk-order" className="block text-slate-300/80 hover:text-white text-xs">
              Bulk &amp; Corporate Desk
            </a>
          </div>
          <div className="space-y-2 text-sm">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">
              Policies
            </h4>
            {Object.keys(POLICIES).map((key) => (
              <button
                key={key}
                onClick={() => setActivePolicy(key)}
                className="block text-slate-300/80 hover:text-white text-xs capitalize cursor-pointer"
              >
                {key === "returns" ? "Replacement & Hygiene" : `${key} Policy`}
              </button>
            ))}
          </div>
          <div className="space-y-2.5 text-xs">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">
              Contact GENMED
            </h4>
            <p className="flex items-center gap-2 text-slate-300">
              <Globe className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
              <span>{PRODUCT.website}</span>
            </p>
            <p className="flex items-center gap-2 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
              <span>{PRODUCT.supportPhone}</span>
            </p>
            <p className="flex items-center gap-2 text-slate-300 break-all">
              <Mail className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
              <span>{PRODUCT.supportEmail}</span>
            </p>
            <button
              onClick={handleSupportWhatsApp}
              className="mt-2 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B8F2E] hover:bg-[#087023] text-white font-bold cursor-pointer transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp Support</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 sm:mt-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <p className="flex items-center gap-1.5 text-center sm:text-left">
            <AlertCircle className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
            For minor injuries &amp; emergency first-aid care. Always consult a qualified physician
            for serious conditions.
          </p>
          <p className="shrink-0">
            © {new Date().getFullYear()} {PRODUCT.businessName}
          </p>
        </div>
      </footer>

      {/* Live Gujarat Purchase Notification Toast (every 10s, 50 unique entries) */}
      <PurchaseNotificationToast />

      {/* Floating Support Button */}
      <button
        onClick={handleSupportWhatsApp}
        className="fixed bottom-20 right-4 lg:bottom-5 lg:right-5 z-40 w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-[#112233] hover:bg-[#1D3550] border border-white/20 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        aria-label="WhatsApp Support"
        title="Need help? Chat with GENMED Support"
      >
        <WhatsAppIcon className="w-5 h-5 text-[#4ADE80]" />
      </button>

      {/* === Sticky Mobile Bottom Order Bar === */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/96 backdrop-blur-md border-t border-[#D7E6EC] px-3.5 pt-2.5 safe-pb shadow-[0_-8px_24px_rgba(17,34,51,0.1)]">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/images/genmed-hero.jpg"
              alt={PRODUCT.name}
              className="w-10 h-10 rounded-lg object-cover border border-[#D7E6EC] bg-white shrink-0"
            />
            <div className="leading-tight min-w-0 tabular-nums">
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-black text-[#112233] font-display">
                  ₹{pricing.grandTotal}
                </span>
                <span className="text-[11px] text-slate-400 line-through">₹{pricing.mrpTotal}</span>
              </div>
              <p className="text-[10px] font-bold text-[#0B8F2E] truncate">
                {qty} {qty === 1 ? "Kit" : "Kits"} • Save ₹{pricing.savingsVsMrp} • FREE Ship
              </p>
            </div>
          </div>
          <button
            onClick={() => openCheckout()}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm btn-genmed-cta cursor-pointer transition-all"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Order Now</span>
          </button>
        </div>
      </div>

      {/* Unified Direct Razorpay Order Modal */}
      <OrderModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        qty={qty}
        setQty={setQty}
        onSuccess={(details) => setSuccessInfo(details)}
        onJumpToBulk={jumpToBulk}
      />

      {/* Order Confirmation Modal */}
      <AnimatePresence>
        {successInfo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#112233]/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
            onClick={() => setSuccessInfo(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#D7E6EC] p-5 sm:p-7 safe-pb text-center shadow-2xl space-y-4 sm:space-y-5"
            >
              <div className="w-14 h-14 rounded-full bg-[#EAF7EE] border border-[#BBF7D0] text-[#0B8F2E] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF7EE] text-[#0B8F2E] text-[10px] font-bold uppercase tracking-wider mb-1.5">
                  Payment Verified
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#112233] font-display">
                  Order Confirmed
                </h3>
                <p className="text-xs text-slate-500 mt-1">{successInfo.emailStatus}</p>
              </div>

              <div className="bg-[#F4F9FB] border border-[#D7E6EC] rounded-xl p-4 text-xs sm:text-sm space-y-2 text-left tabular-nums">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Order ID</span>
                  <span className="font-mono font-bold text-[#112233] truncate">
                    {successInfo.orderId}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Payment ID</span>
                  <span className="font-mono text-xs font-semibold text-slate-700 truncate">
                    {successInfo.paymentId}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Quantity</span>
                  <span className="font-bold text-[#112233]">{successInfo.qty} Kit(s)</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Status</span>
                  <span className="font-bold text-[#0B8F2E]">{successInfo.paymentLabel}</span>
                </div>
                <div className="flex justify-between gap-3 border-t border-[#D7E6EC] pt-2.5 mt-2">
                  <span className="font-bold text-[#112233]">Amount Paid</span>
                  <span className="font-black text-[#D61F26] text-lg font-display">
                    ₹{successInfo.total}
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                <FileDown className="w-3.5 h-3.5 text-[#0B8F2E] shrink-0" />
                <span>PDF invoice downloaded automatically to your device.</span>
              </div>

              <div className="space-y-2.5">
                <a
                  href={successInfo.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-md transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>
                    {successInfo.whatsappAutoOpened
                      ? "Re-open Order Data on WhatsApp"
                      : "Send Order Data on WhatsApp"}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() =>
                    generateAndDownloadShippingLabel({
                      orderId: successInfo.orderId,
                      paymentId: successInfo.paymentId,
                      paymentStatus: "PREPAID",
                      customer: successInfo.customer,
                      pricing: calculatePrice(successInfo.qty, "upi"),
                    })
                  }
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-[#D7E6EC] hover:border-[#112233] text-[#112233] font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <FileDown className="w-3.5 h-3.5 text-[#D61F26]" />
                  <span>Download Courier Shipping Label (A6 PDF)</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={handleCopySummary}
                    className="py-2.5 px-3 rounded-xl bg-[#F4F9FB] border border-[#D7E6EC] hover:border-[#0B8F2E] text-[#112233] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#0B8F2E]" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Summary
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setSuccessInfo(null)}
                    className="py-2.5 px-3 rounded-xl bg-[#112233] hover:bg-[#1D3550] text-white font-bold text-xs cursor-pointer"
                  >
                    Done
                  </button>
                </div>

                {/* Review & Social Follow Strip */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Thank you for choosing GENMED®! Stay connected:
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
                    <a
                      href={PRODUCT.googleReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EAF7EE] text-[#0B8F2E] hover:bg-[#DCFCE7] transition-colors"
                    >
                      <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>Google Review</span>
                    </a>
                    <a
                      href={PRODUCT.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FDF2F8] text-[#BE185D] hover:bg-[#FCE7F3] transition-colors"
                    >
                      <InstagramIcon className="w-3 h-3" />
                      <span>Instagram</span>
                    </a>
                    <a
                      href={PRODUCT.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors"
                    >
                      <FacebookIcon className="w-3 h-3" />
                      <span>Facebook</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Policy Modal */}
      <AnimatePresence>
        {activePolicy && POLICIES[activePolicy] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#112233]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setActivePolicy(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#D7E6EC] p-5 sm:p-6 safe-pb shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-[#112233] font-display">
                  {POLICIES[activePolicy].title}
                </h3>
                <button
                  onClick={() => setActivePolicy(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600 list-disc pl-5 leading-relaxed">
                {POLICIES[activePolicy].body.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
