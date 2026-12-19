"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Send,
  FileText,
  Truck,
  Clock,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  ChevronDown,
  ArrowRight,
  BadgeCheck,
} from "lucide-react";
import { buildWhatsAppBulkMessage, PRODUCT } from "@/lib/product";
import { WhatsAppIcon } from "./Icons";

const ORG_TYPES = [
  "Hospital / Clinic",
  "Corporate / Office",
  "School / College",
  "Factory / Warehouse",
  "Housing Society",
  "Event / Travel Agency",
  "Dealer / Reseller",
  "Other",
];

const TIER_TABS = [
  { id: "10-19", label: "10–19 Kits", discountPct: 7, badge: "7% OFF", preset: 10 },
  { id: "20-49", label: "20–49 Kits", discountPct: 10, badge: "10% OFF", preset: 20 },
  { id: "50-99", label: "50–99 Kits", discountPct: 12, badge: "12% EST.", preset: 50 },
  { id: "100+", label: "100+ Kits", discountPct: 15, badge: "CUSTOM", preset: 100 },
];

function getBulkEstimate(qty: number) {
  const safeQty = Math.max(10, Math.floor(qty || 10));
  let pct = 7;
  if (safeQty >= 100) pct = 15;
  else if (safeQty >= 50) pct = 12;
  else if (safeQty >= 20) pct = 10;

  const estPerKit = Math.round(PRODUCT.unitPriceOnline * (1 - pct / 100));
  const estTotal = estPerKit * safeQty;
  const estSavings = PRODUCT.unitPriceOnline * safeQty - estTotal;
  return { safeQty, pct, estPerKit, estTotal, estSavings };
}

export default function BulkOrderSection() {
  const [form, setForm] = useState({
    companyName: "",
    organizationType: "Hospital / Clinic",
    contactName: "",
    mobile: "",
    email: "",
    qty: 25,
    city: "",
    state: "",
    gstNumber: "",
    requiredBy: "",
    notes: "",
  });

  const [showExtras, setShowExtras] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    inquiryId: string;
    emailSent: boolean;
    message?: string;
  } | null>(null);

  const estimate = useMemo(() => getBulkEstimate(Number(form.qty || 10)), [form.qty]);

  const activeTierId = useMemo(() => {
    const q = Number(form.qty || 0);
    if (q >= 100) return "100+";
    if (q >= 50) return "50-99";
    if (q >= 20) return "20-49";
    return "10-19";
  }, [form.qty]);

  const isValid =
    form.companyName.trim() !== "" &&
    form.contactName.trim() !== "" &&
    /^[6-9]\d{9}$/.test(form.mobile) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) &&
    Number(form.qty) >= PRODUCT.bulkThreshold &&
    form.city.trim() !== "" &&
    form.state.trim() !== "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValid) {
      setError(
        `Please complete all required fields (valid 10-digit mobile, email, and minimum ${PRODUCT.bulkThreshold} kits).`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bulk-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, qty: Number(form.qty) }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not submit your inquiry.");
      }

      setSubmittedInfo({
        inquiryId: data.inquiryId,
        emailSent: Boolean(data.email?.admin?.sent),
        message: data.email?.admin?.skipped
          ? "Inquiry reference created. Configure SMTP credentials in .env.local to deliver live emails."
          : "Your institutional quote request has been sent directly to our B2B wholesale desk.",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppBulk = () => {
    const id =
      submittedInfo?.inquiryId || `BLK-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const msg = buildWhatsAppBulkMessage({
      inquiryId: id,
      companyName: form.companyName || "My Organization",
      organizationType: form.organizationType,
      contactName: form.contactName || "Buyer",
      mobile: form.mobile || "Not provided",
      email: form.email || "Not provided",
      qty: Number(form.qty || 25),
      city: form.city || "India",
      state: form.state || "",
      gstNumber: form.gstNumber || undefined,
      requiredBy: form.requiredBy || undefined,
      notes: form.notes || undefined,
    });
    window.open(
      `https://wa.me/${PRODUCT.whatsappNumber}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleCopyRef = async () => {
    if (!submittedInfo) return;
    try {
      await navigator.clipboard.writeText(submittedInfo.inquiryId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const fieldCls =
    "w-full px-3.5 py-2.5 rounded-xl bg-[#F4F8FA] border border-transparent text-base sm:text-sm text-[#112233] placeholder:text-slate-400 transition-all hover:bg-[#EDF3F6] focus:bg-white focus:border-[#0B8F2E] focus:outline-none focus:ring-2 focus:ring-[#0B8F2E]/20";

  return (
    <section
      id="bulk-order"
      className="py-14 sm:py-20 bg-[#F4F9FB] border-y border-[#D7E6EC]"
    >
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Clean Minimal Heading */}
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0B8F2E]">
            <Building2 className="w-3.5 h-3.5" />
            Institutional Supply • 10+ Kits
          </p>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#112233] mt-1.5 font-display leading-tight">
            Bulk &amp; Corporate Orders —{" "}
            <span className="text-[#0B8F2E]">GST Wholesale Rates</span>
          </h2>
        </div>

        {/* Sleek Top Horizontal Tier Switcher */}
        <div className="max-w-2xl mx-auto mb-6 sm:mb-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-white border border-[#D7E6EC] shadow-xs">
            {TIER_TABS.map((tier) => {
              const active = activeTierId === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, qty: tier.preset }))}
                  className={`py-2.5 px-2 rounded-xl text-center transition-all cursor-pointer ${
                    active
                      ? "bg-[#112233] text-white shadow-sm"
                      : "text-slate-600 hover:bg-[#F4F9FB] hover:text-[#112233]"
                  }`}
                >
                  <span className="block text-xs font-extrabold leading-tight">{tier.label}</span>
                  <span
                    className={`block text-[10px] font-bold mt-0.5 ${
                      active ? "text-[#4ADE80]" : "text-[#0B8F2E]"
                    }`}
                  >
                    {tier.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified Editorial Split Card */}
        <div className="rounded-3xl bg-white border border-[#D7E6EC] shadow-[0_24px_60px_rgba(17,34,51,0.08)] overflow-hidden grid lg:grid-cols-12">
          {/* LEFT: Bold GenMed Green Summary Panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0B8F2E] via-[#0A7F29] to-[#086320] text-white p-6 sm:p-8 flex flex-col justify-between gap-7 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 w-52 h-52 rounded-full bg-black/15 blur-2xl" />

            <div className="relative z-10 space-y-6">
              {/* Kit Snapshot */}
              <div className="flex items-center gap-3.5">
                <img
                  src="/images/genmed-hero.jpg"
                  alt="GENMED First-Aid Kit"
                  className="w-16 h-16 rounded-2xl object-cover bg-white p-1 shadow-md shrink-0"
                />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#FEF08A]">
                    <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                    ISO 9001:2015
                  </span>
                  <h3 className="text-base sm:text-lg font-black font-display leading-snug">
                    {PRODUCT.name}
                  </h3>
                  <p className="text-[11px] text-[#DCFCE7]">HSN {PRODUCT.hsn} • GST Ready</p>
                </div>
              </div>

              {/* Dynamic Wholesale Readout */}
              <div className="pt-5 border-t border-white/20 space-y-1.5 tabular-nums">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#DCFCE7]">
                  Estimated Wholesale Rate ({estimate.safeQty} Kits)
                </p>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-4xl sm:text-[42px] font-black font-display leading-none">
                    ₹{estimate.estPerKit}
                  </span>
                  <span className="text-sm text-[#DCFCE7] font-medium">/ kit</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/20 text-[#FEF08A] text-[10.5px] font-extrabold">
                    {estimate.pct}% OFF
                  </span>
                </div>
                <p className="text-xs text-[#DCFCE7] pt-1">
                  Est. Total:{" "}
                  <strong className="text-white font-extrabold">
                    ₹{estimate.estTotal.toLocaleString("en-IN")}
                  </strong>{" "}
                  • Extra savings ~₹{estimate.estSavings.toLocaleString("en-IN")}
                </p>
              </div>

              {/* 3 Clean Hairline Perks */}
              <div className="space-y-3 pt-2 text-xs text-white/95">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#FEF08A] shrink-0" />
                  <span>Proper GST input invoice on every bulk order</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#FEF08A] shrink-0" />
                  <span>Tracked pan-India freight &amp; priority dispatch</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#FEF08A] shrink-0" />
                  <span>Formal email quotation within 2 business hours</span>
                </div>
              </div>
            </div>

            {/* Bottom WhatsApp Quick Link */}
            <button
              type="button"
              onClick={handleWhatsAppBulk}
              className="relative z-10 w-full py-3 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Prefer Instant Chat? WhatsApp B2B Desk</span>
            </button>
          </div>

          {/* RIGHT: Clean Airy Form */}
          <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-center">
            {submittedInfo ? (
              <div className="text-center py-8 space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#EAF7EE] border border-[#BBF7D0] text-[#0B8F2E] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#112233] font-display">
                    Quote Request Received
                  </h3>
                  <div className="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4F9FB] border border-[#D7E6EC] text-xs sm:text-sm">
                    <span className="text-slate-500">Ref:</span>
                    <span className="font-mono font-extrabold text-[#0B8F2E]">
                      {submittedInfo.inquiryId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyRef}
                      className="text-slate-500 hover:text-[#112233] cursor-pointer"
                      aria-label="Copy Reference ID"
                    >
                      {copiedId ? (
                        <Check className="w-3.5 h-3.5 text-[#0B8F2E]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  {submittedInfo.message}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
                  <button
                    onClick={handleWhatsAppBulk}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] text-white font-extrabold text-sm transition-colors cursor-pointer"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    Fast-Track on WhatsApp
                  </button>
                  <button
                    onClick={() => {
                      setSubmittedInfo(null);
                      setForm((prev) => ({ ...prev, notes: "" }));
                    }}
                    className="px-6 py-3 rounded-xl bg-[#F4F9FB] hover:bg-[#E7F0F4] text-[#112233] font-bold text-sm transition-colors cursor-pointer"
                  >
                    New Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="mb-1">
                  <h3 className="text-lg sm:text-xl font-black text-[#112233] font-display">
                    Get Your Bulk Quote
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Share basic details below — we&apos;ll email your formal GST quotation.
                  </p>
                </div>

                {error && (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FDECEC] border border-[#F8C6C8] text-[#B0161C] text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Row 1: Org Name + Type */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Organization / Company *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. City Care Hospital"
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Type *
                    </label>
                    <select
                      value={form.organizationType}
                      onChange={(e) => setForm({ ...form, organizationType: e.target.value })}
                      className={`${fieldCls} cursor-pointer`}
                    >
                      {ORG_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Row 2: Qty + Contact Name */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Quantity (Min 10 Kits) *
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={10}
                      required
                      value={form.qty}
                      onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })}
                      className={`${fieldCls} font-extrabold text-[#0B8F2E] tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Full name"
                      value={form.contactName}
                      onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                </div>

                {/* Row 3: Mobile + Email */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={10}
                      placeholder="10-digit number"
                      value={form.mobile}
                      onChange={(e) =>
                        setForm({ ...form, mobile: e.target.value.replace(/\D/g, "") })
                      }
                      className={`${fieldCls} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="purchase@company.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                </div>

                {/* Row 4: City + State */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Surat"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Gujarat"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                </div>

                {/* Collapsible Optional Fields */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowExtras((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B8F2E] hover:text-[#087023] cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${showExtras ? "rotate-180" : ""}`}
                    />
                    <span>
                      {showExtras ? "Hide" : "+ Add"} GSTIN, Delivery Date &amp; Notes (Optional)
                    </span>
                  </button>

                  {showExtras && (
                    <div className="mt-3 pt-3 border-t border-slate-100 space-y-3.5">
                      <div className="grid sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            GSTIN
                          </label>
                          <input
                            type="text"
                            placeholder="24ABCDE1234F1Z5"
                            value={form.gstNumber}
                            onChange={(e) =>
                              setForm({ ...form, gstNumber: e.target.value.toUpperCase() })
                            }
                            className={`${fieldCls} font-mono uppercase`}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Target Delivery Date
                          </label>
                          <input
                            type="date"
                            value={form.requiredBy}
                            onChange={(e) => setForm({ ...form, requiredBy: e.target.value })}
                            className={fieldCls}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Custom Branding / Notes
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Custom sticker logo, multi-branch shipping, etc."
                          value={form.notes}
                          onChange={(e) => setForm({ ...form, notes: e.target.value })}
                          className={`${fieldCls} resize-none`}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Single Bold Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#112233] hover:bg-[#0B8F2E] disabled:opacity-60 active:scale-[0.99] text-white font-extrabold text-sm sm:text-[15px] shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer mt-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Quote Request...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Bulk Quote Request</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
