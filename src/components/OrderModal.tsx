"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Minus,
  ShieldCheck,
  Loader2,
  Truck,
  Tag,
  Building2,
  AlertCircle,
  CheckCircle2,
  User,
  Phone,
  Mail,
  MapPin,
  Hash,
  Lock,
  ArrowRight,
  FileText,
} from "lucide-react";
import {
  calculatePrice,
  buildShippingLabelUrl,
  buildWhatsAppOrderMessage,
  generateOrderId,
  PRODUCT,
} from "@/lib/product";
import { generateAndDownloadReceipt, type CustomerForm } from "@/lib/receipt";
import { WhatsAppIcon } from "./Icons";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: (resp: unknown) => void) => void;
    };
  }
}

export interface OrderSuccessDetails {
  orderId: string;
  paymentId: string;
  paymentLabel: string;
  qty: number;
  total: number;
  whatsappUrl: string;
  whatsappMessage: string;
  whatsappAutoOpened: boolean;
  emailStatus: string;
  customer: CustomerForm;
}

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
  qty: number;
  setQty: React.Dispatch<React.SetStateAction<number>>;
  onSuccess: (details: OrderSuccessDetails) => void;
  onJumpToBulk: () => void;
}

const QUICK_QTYS = [
  { qty: 1, label: "1 Kit", tag: "" },
  { qty: 2, label: "2 Kits", tag: "2% OFF" },
  { qty: 3, label: "3 Kits", tag: "4% OFF" },
  { qty: 5, label: "5 Kits", tag: "5% OFF" },
  { qty: 10, label: "10 Kits", tag: "7% OFF" },
  { qty: 20, label: "20 Kits", tag: "10% OFF" },
];

export default function OrderModal({
  open,
  onClose,
  qty,
  setQty,
  onSuccess,
  onJumpToBulk,
}: OrderModalProps) {
  const [form, setForm] = useState<CustomerForm>({
    name: "",
    mobile: "",
    email: "",
    address: "",
    address2: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [errors, setErrors] = useState<{ mobile?: string; email?: string; pincode?: string }>({});
  const [processing, setProcessing] = useState(false);
  const [stageLabel, setStageLabel] = useState<string>("Opening Secure Payment...");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const pricing = calculatePrice(qty, "upi");

  const validateField = (field: "mobile" | "email" | "pincode", value: string) => {
    let msg = "";
    if (field === "mobile" && value && !/^[6-9]\d{9}$/.test(value)) {
      msg = "Enter a valid 10-digit Indian mobile number";
    } else if (field === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      msg = "Enter a valid email address";
    } else if (field === "pincode" && value && !/^\d{6}$/.test(value)) {
      msg = "Enter a valid 6-digit pincode";
    }
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const isFormValid =
    form.name.trim() !== "" &&
    /^[6-9]\d{9}$/.test(form.mobile) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) &&
    form.address.trim() !== "" &&
    form.city.trim() !== "" &&
    form.state.trim() !== "" &&
    /^\d{6}$/.test(form.pincode);

  const handleDirectRazorpayCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!isFormValid) {
      setSubmitError("Please complete all required delivery fields accurately to continue.");
      return;
    }

    const combinedAddress = [form.address.trim(), (form.address2 || "").trim()]
      .filter(Boolean)
      .join(", ");
    const customerPayload: CustomerForm = {
      ...form,
      address: combinedAddress,
    };

    setProcessing(true);
    setStageLabel("Preparing Razorpay Checkout...");

    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qty: pricing.qty, customer: customerPayload }),
      });

      const order = await res.json();
      if (!res.ok || !order.id) {
        throw new Error(
          order.error ||
            "Could not initialize Razorpay checkout. Please verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local."
        );
      }

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay checkout script failed to load. Please check your internet connection and refresh."
        );
      }

      const rzp = new window.Razorpay({
        key: order.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency || "INR",
        order_id: order.id,
        name: PRODUCT.name,
        description: `${pricing.qty} × ${PRODUCT.subtitle}`,
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.mobile,
        },
        notes: {
          product: PRODUCT.name,
          sku: PRODUCT.sku,
          qty: String(pricing.qty),
          address: `${combinedAddress}, ${form.city}, ${form.state} - ${form.pincode}`,
        },
        theme: { color: "#0B8F2E" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            setProcessing(true);
            setStageLabel("Verifying Payment & Preparing WhatsApp Order...");

            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                formData: customerPayload,
                qty: pricing.qty,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }

            const paymentLabel = "PAID — Razorpay Verified";
            const finalOrderId = response.razorpay_order_id || generateOrderId("CG");
            const labelUrl = buildShippingLabelUrl({
              origin: typeof window !== "undefined" ? window.location.origin : undefined,
              orderId: finalOrderId,
              paymentId: response.razorpay_payment_id,
              name: form.name,
              mobile: form.mobile,
              address: combinedAddress,
              city: form.city,
              state: form.state,
              pincode: form.pincode,
              qty: pricing.qty,
            });

            const whatsappMessage = buildWhatsAppOrderMessage({
              orderId: finalOrderId,
              paymentId: response.razorpay_payment_id,
              ...customerPayload,
              qty: pricing.qty,
              paymentLabel,
              pricing,
              labelUrl,
            });
            const whatsappUrl = `https://wa.me/${PRODUCT.whatsappNumber}?text=${encodeURIComponent(
              whatsappMessage
            )}`;

            // Auto-download clinical PDF invoice
            try {
              generateAndDownloadReceipt({
                orderId: finalOrderId,
                paymentId: response.razorpay_payment_id,
                paymentMethod: paymentLabel,
                customer: customerPayload,
                pricing,
              });
            } catch (pdfErr) {
              console.warn("PDF receipt generation skipped:", pdfErr);
            }

            // Automatically open WhatsApp with full verified order data
            const openedTab = window.open(whatsappUrl, "_blank", "noopener,noreferrer");

            onClose();
            onSuccess({
              orderId: finalOrderId,
              paymentId: response.razorpay_payment_id,
              paymentLabel,
              qty: pricing.qty,
              total: pricing.grandTotal,
              whatsappUrl,
              whatsappMessage,
              whatsappAutoOpened: Boolean(openedTab),
              customer: { ...customerPayload },
              emailStatus: verifyData?.email?.customer?.sent
                ? "Invoice emailed to you & A6 Shipping Label sent to dispatch desk"
                : verifyData?.email?.admin?.sent
                ? "Order & A6 Shipping Label emailed to dispatch desk"
                : verifyData?.email?.admin?.error
                ? `Verified! (Email issue: ${verifyData.email.admin.error})`
                : "Payment verified & WhatsApp order summary ready",
            });
          } catch (verifyErr) {
            setSubmitError(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed. Contact support with your payment ID."
            );
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      });

      rzp.on("payment.failed", () => {
        setSubmitError("Payment could not be completed or was cancelled. Please try again.");
        setProcessing(false);
      });

      rzp.open();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not initiate payment.");
      setProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#0B2545]/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => !processing && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[94dvh] flex flex-col"
          >
            {/* Mobile Sheet Handle */}
            <div className="sm:hidden bg-[#112233] pt-2.5 flex justify-center shrink-0">
              <span className="w-10 h-1 rounded-full bg-white/30" />
            </div>

            {/* GENMED Checkout Header */}
            <div className="bg-[#112233] text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-start justify-between gap-3 border-b-2 border-[#0B8F2E] shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#4ADE80]">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>GENMED® Secure Checkout</span>
                </div>
                <h2 className="text-base sm:text-xl font-black tracking-tight mt-0.5 font-display truncate">
                  Order {PRODUCT.name}
                </h2>
                <p className="text-[11px] text-slate-300 mt-0.5 truncate">
                  Pay on Razorpay → Auto WhatsApp Confirmation
                </p>
              </div>
              <button
                type="button"
                onClick={() => !processing && onClose()}
                disabled={processing}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40 shrink-0"
                aria-label="Close checkout"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Process Step Strip */}
            <div className="bg-[#F0F7F8] border-b border-[#D5E6E8] px-4 sm:px-6 py-2 flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-semibold shrink-0 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-1.5 text-[#0B2545] whitespace-nowrap">
                <span className="w-4 h-4 rounded-full bg-[#0E7C86] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <span>Delivery Address</span>
              </div>
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              <div className="flex items-center gap-1.5 text-slate-700 whitespace-nowrap">
                <span className="w-4 h-4 rounded-full bg-white border border-slate-300 text-[#0B2545] text-[10px] font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <span>Razorpay Pay</span>
              </div>
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              <div className="flex items-center gap-1 text-emerald-700 whitespace-nowrap">
                <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsApp Order</span>
              </div>
            </div>

            {/* Form Wrapper with Sticky Footer CTA */}
            <form
              id="direct-order-form"
              onSubmit={handleDirectRazorpayCheckout}
              className="flex flex-col flex-1 min-h-0"
            >
              <div className="overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4 sm:space-y-5 flex-1">
              {/* Quantity Block */}
              <div className="bg-[#F6FAFB] border border-[#DCE8EC] rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src="/images/genmed-hero.jpg"
                      alt={PRODUCT.name}
                      className="w-12 h-12 rounded-lg object-cover border border-[#D7E6EC] bg-white shrink-0"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#0B2545] leading-tight">
                        {PRODUCT.name}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        ₹{PRODUCT.unitPriceOnline}/kit{" "}
                        <span className="line-through text-slate-400">₹{PRODUCT.mrp}</span> • Free
                        Delivery
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-md hover:bg-slate-100 flex items-center justify-center text-[#0B2545] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center font-bold text-sm text-[#0B2545] tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(PRODUCT.maxRegularQty, q + 1))}
                      className="w-8 h-8 rounded-md hover:bg-slate-100 flex items-center justify-center text-[#0B2545] cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Quick Pack Chips */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
                  {QUICK_QTYS.map((chip) => {
                    const active = qty === chip.qty;
                    return (
                      <button
                        key={chip.qty}
                        type="button"
                        onClick={() => setQty(chip.qty)}
                        className={`py-2 px-2 rounded-lg border text-center transition-all cursor-pointer ${
                          active
                            ? "bg-[#0B8F2E] text-white border-[#0B8F2E] shadow-sm"
                            : "bg-white text-[#112233] border-slate-200 hover:border-[#0B8F2E]/60"
                        }`}
                      >
                        <span className="block text-xs font-bold leading-tight">{chip.label}</span>
                        <span
                          className={`block text-[10px] font-semibold mt-0.5 ${
                            active
                              ? "text-[#DCFCE7]"
                              : chip.tag
                              ? "text-[#0B8F2E]"
                              : "text-slate-400"
                          }`}
                        >
                          {chip.tag || "Standard"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {qty >= 5 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToBulk();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#E7F4F5] border border-[#B8DCE0] text-[#095F67] text-xs font-semibold hover:bg-[#D7ECEE] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 text-left">
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      Ordering 10+ kits for clinic, office, or school? Get GST wholesale rates.
                    </span>
                    <span className="font-bold underline shrink-0">Bulk Quote →</span>
                  </button>
                )}
              </div>

              {/* Delivery Details */}
              <div className="space-y-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Patient / Recipient Delivery Details
                </p>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        placeholder="Recipient full name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E7C86]/30 focus:border-[#0E7C86]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      WhatsApp / Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        value={form.mobile}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, "");
                          setForm({ ...form, mobile: v });
                          validateField("mobile", v);
                        }}
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0E7C86]/30 focus:border-[#0E7C86]"
                      />
                    </div>
                    {errors.mobile && (
                      <p className="text-[11px] text-[#C81E30] mt-1">{errors.mobile}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Email Address (Invoice & Order Copy) *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        validateField("email", e.target.value);
                      }}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E7C86]/30 focus:border-[#0E7C86]"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-[11px] text-[#C81E30] mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Address Line 1 (House / Flat No., Building, Street) *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="House / Flat No., Building, Street"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E7C86]/30 focus:border-[#0E7C86]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Address Line 2 (Area, Locality, Landmark — Optional)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Society, Area, Sector, Near Landmark"
                      value={form.address2 || ""}
                      onChange={(e) => setForm({ ...form, address2: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E7C86]/30 focus:border-[#0E7C86]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E7C86]/30 focus:border-[#0E7C86]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E7C86]/30 focus:border-[#0E7C86]"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Pincode *
                    </label>
                    <div className="relative">
                      <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5 sm:top-3" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={6}
                        placeholder="6-digit pincode"
                        value={form.pincode}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, "");
                          setForm({ ...form, pincode: v });
                          validateField("pincode", v);
                        }}
                        className="w-full pl-8 pr-3 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm text-[#0B2545] placeholder:text-slate-400 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0E7C86]/30 focus:border-[#0E7C86]"
                      />
                    </div>
                    {errors.pincode && (
                      <p className="text-[11px] text-[#C81E30] mt-1">{errors.pincode}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Clinical Order Summary */}
              <div className="bg-[#F6FAFB] border border-[#DCE8EC] rounded-xl p-4 space-y-2 text-sm tabular-nums">
                <div className="flex justify-between text-slate-600">
                  <span>
                    Subtotal ({qty} × ₹{pricing.unitPrice})
                  </span>
                  <span className="font-medium text-[#0B2545]">₹{pricing.subtotal}</span>
                </div>
                {pricing.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      Multi-Pack Discount ({pricing.discountPercent}%)
                    </span>
                    <span>−₹{pricing.discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#0E7C86]" />
                    Insured Pan-India Delivery
                  </span>
                  <span className="font-bold text-emerald-700">FREE</span>
                </div>
                <div className="border-t border-[#DCE8EC] pt-2.5 mt-2 flex justify-between items-center">
                  <div>
                    <span className="font-extrabold text-[#0B2545] block">Total Payable</span>
                    <span className="text-[11px] text-slate-500">Inclusive of all taxes</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-[#0B2545] font-display">
                      ₹{pricing.grandTotal}
                    </span>
                    <span className="text-[11px] text-emerald-700 font-semibold flex items-center justify-end gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Save ₹{pricing.savingsVsMrp} vs MRP
                    </span>
                  </div>
                </div>
              </div>

              {submitError && (
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FDF2F4] border border-[#F5C6CD] text-[#9E1C2D] text-xs font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}
              </div>

              {/* Sticky Bottom Payment Action Bar */}
              <div className="shrink-0 border-t border-[#DCE8EC] bg-white px-4 sm:px-6 pt-3 pb-3 safe-pb space-y-2 shadow-[0_-6px_20px_rgba(11,37,69,0.06)]">
                <button
                  type="submit"
                  disabled={processing}
                  className="w-full py-3.5 px-4 sm:px-5 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base btn-genmed-cta flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-65 tabular-nums"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                      <span className="truncate">{stageLabel}</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5 shrink-0" />
                      <span>Pay ₹{pricing.grandTotal} Securely with Razorpay</span>
                      <ArrowRight className="w-4 h-4 shrink-0 hidden sm:inline" />
                    </>
                  )}
                </button>

                <div className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 gap-y-1 text-[10px] sm:text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 text-[#0E7C86]" />
                    UPI • Cards • NetBanking
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <WhatsAppIcon className="w-3 h-3 text-emerald-600" />
                    Auto WhatsApp Order
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FileText className="w-3 h-3 text-[#0B2545]" />
                    PDF Invoice
                  </span>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
