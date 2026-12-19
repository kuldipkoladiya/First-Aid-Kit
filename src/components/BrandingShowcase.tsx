"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ZoomIn, X, ChevronLeft, ChevronRight, ArrowRight, Sparkles } from "lucide-react";

export interface BrandingSample {
  src: string;
  title: string;
  styleTag: string;
  desc: string;
}

export const BRANDING_SAMPLES: BrandingSample[] = [
  {
    src: "/images/branding/mann-graphics.jpg",
    title: "Mann Graphics",
    styleTag: "Minimal Logo",
    desc: "Clean white lid with bold centered company logo & contact details.",
  },
  {
    src: "/images/branding/hb-insurance.jpg",
    title: "HB Insurance & Investment",
    styleTag: "Advisory Card",
    desc: "Full service list, advisor contact & custom tagline beside GENMED®.",
  },
  {
    src: "/images/branding/voxfin-wealth.jpg",
    title: "Voxfin Wealth",
    styleTag: "Photo & Brand",
    desc: "Personalized financial advisor portrait, QR/contact & services layout.",
  },
  {
    src: "/images/branding/emerald-surat.jpg",
    title: "Sardardham GPBO — Emerald",
    styleTag: "Community / Network",
    desc: "Group branding with member network backdrop & helpline strip.",
  },
  {
    src: "/images/branding/shree-impex.jpg",
    title: "Shree Impex, Surat",
    styleTag: "Business Info",
    desc: "Product highlights, address, phone numbers & custom tagline.",
  },
  {
    src: "/images/branding/jayna-minimal.jpg",
    title: "Jayna — Symbol of Purity",
    styleTag: "Co-Branded Logo",
    desc: "Fresh gradient cover with client brand centered in the emblem ring.",
  },
  {
    src: "/images/branding/jayna-ghee.jpg",
    title: "Jayna A2 Desi Cow Ghee",
    styleTag: "Full-Wrap Art",
    desc: "Custom illustrated promotional cover with full brand storytelling.",
  },
  {
    src: "/images/branding/aap-gujarat.jpg",
    title: "Event & Awareness Drive",
    styleTag: "Campaign Edition",
    desc: "Public outreach & event giveaway branding with leader/team photos.",
  },
  {
    src: "/images/branding/genmed-standard.jpg",
    title: "GENMED® Official Box",
    styleTag: "Standard Edition",
    desc: "Classic ready-to-ship GENMED® ISO 9001:2015 branded lid design.",
  },
];

interface BrandingShowcaseProps {
  onSelectStyle: (sample: BrandingSample) => void;
}

export default function BrandingShowcase({ onSelectStyle }: BrandingShowcaseProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const activeSample = activeIdx !== null ? BRANDING_SAMPLES[activeIdx] : null;

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeIdx === null) return;
    setActiveIdx((activeIdx - 1 + BRANDING_SAMPLES.length) % BRANDING_SAMPLES.length);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeIdx === null) return;
    setActiveIdx((activeIdx + 1) % BRANDING_SAMPLES.length);
  };

  return (
    <div className="mb-8 sm:mb-10">
      {/* Sub-header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#0B8F2E]">
            <Sparkles className="w-3.5 h-3.5" />
            Live Client Portfolio
          </span>
          <h3 className="text-lg sm:text-2xl font-black text-[#112233] font-display mt-0.5">
            Real Custom-Branded Kits We&apos;ve Delivered
          </h3>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#D7E6EC] text-[11px] font-bold text-slate-600 shadow-2xs">
          <ZoomIn className="w-3.5 h-3.5 text-[#0B8F2E]" />
          {BRANDING_SAMPLES.length} Designs • Tap to Zoom
        </span>
      </div>

      {/* Responsive Clean Gallery Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        {BRANDING_SAMPLES.map((sample, i) => (
          <button
            key={sample.src}
            type="button"
            onClick={() => setActiveIdx(i)}
            className={`group text-left bg-white rounded-2xl border border-[#DCE8EC] hover:border-[#0B8F2E] hover:shadow-[0_12px_30px_rgba(11,143,46,0.12)] transition-all overflow-hidden flex flex-col cursor-pointer ${
              i === BRANDING_SAMPLES.length - 1 ? "col-span-2 md:col-span-1" : ""
            }`}
          >
            <div className="relative aspect-[4/3] bg-white p-2 sm:p-3 overflow-hidden">
              <img
                src={sample.src}
                alt={`${sample.title} — Custom Branded GENMED First-Aid Kit`}
                className="w-full h-full object-contain group-hover:scale-[1.04] transition-transform duration-300"
              />
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#F4F9FB]/95 border border-[#D7E6EC] text-[#0B8F2E] text-[9.5px] sm:text-[10px] font-extrabold">
                {sample.styleTag}
              </span>
              <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#112233]/0 group-hover:bg-[#112233]/80 text-white flex items-center justify-center transition-colors">
                <ZoomIn className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </span>
            </div>
            <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 border-t border-slate-100 bg-[#FAFCFD] flex-1 flex flex-col justify-between gap-1">
              <p className="text-xs sm:text-[13px] font-extrabold text-[#112233] leading-tight line-clamp-1">
                {sample.title}
              </p>
              <p className="text-[10.5px] sm:text-[11px] text-slate-500 line-clamp-1">
                {sample.desc}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Full-Screen Zoom Lightbox */}
      <AnimatePresence>
        {activeSample && activeIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIdx(null)}
            className="fixed inset-0 z-50 bg-[#112233]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-white/20"
            >
              {/* Lightbox Header */}
              <div className="px-4 sm:px-6 py-3.5 bg-[#112233] text-white flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4ADE80]">
                    {activeSample.styleTag} • {activeIdx + 1} / {BRANDING_SAMPLES.length}
                  </span>
                  <h4 className="text-sm sm:text-base font-black font-display truncate">
                    {activeSample.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveIdx(null)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Large Kit Preview */}
              <div className="relative bg-white p-3 sm:p-6 flex items-center justify-center min-h-[240px] max-h-[65vh]">
                <img
                  src={activeSample.src}
                  alt={activeSample.title}
                  className="max-h-[58vh] w-auto object-contain rounded-xl"
                />

                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous design"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white border border-slate-200 shadow-md flex items-center justify-center text-[#112233] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next design"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white border border-slate-200 shadow-md flex items-center justify-center text-[#112233] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Lightbox Footer */}
              <div className="px-4 sm:px-6 py-4 bg-[#F4F9FB] border-t border-[#D7E6EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-600">{activeSample.desc}</p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectStyle(activeSample);
                    setActiveIdx(null);
                  }}
                  className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B8F2E] hover:bg-[#087023] text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors cursor-pointer"
                >
                  <span>Request Similar Design</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
