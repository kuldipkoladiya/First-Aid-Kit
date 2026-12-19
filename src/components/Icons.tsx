import React from "react";

export const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.396.015 12.03c0 2.12.559 4.191 1.62 6.06L0 24l6.117-1.604a11.845 11.845 0 005.932 1.577h.005c6.632 0 12.03-5.396 12.033-12.03a11.85 11.85 0 00-3.528-8.503z" />
  </svg>
);

/**
 * Exact vector recreation of the GENMED® Shoppes Pvt. Ltd. logo
 * from the uploaded First-Aid Kit cover (green cross + white ring + red ECG pulse + bold red GENMED®).
 */
export const GenMedMark = ({ className = "w-10 h-9" }: { className?: string }) => (
  <svg
    viewBox="0 0 64 56"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Emerald Green Medical Cross */}
    <rect x="20" y="2" width="24" height="52" rx="5" fill="#0B8F2E" />
    <rect x="4" y="16" width="56" height="24" rx="5" fill="#0B8F2E" />
    {/* Crisp White Inner Circle */}
    <circle cx="32" cy="28" r="15.5" fill="#FFFFFF" stroke="#087023" strokeWidth="1.5" />
    {/* Red ECG Heartbeat Pulse Line */}
    <path
      d="M19.5 28.5H24.2L26.8 20.5L30.5 36L34.4 19.5L37.4 31.8L39.6 28.5H44.5"
      stroke="#D61F26"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BrandLogo = ({
  dark = false,
  showTagline = false,
  className = "",
}: {
  dark?: boolean;
  showTagline?: boolean;
  className?: string;
}) => (
  <div className={`inline-flex items-center gap-2 ${className}`}>
    <div
      className={`shrink-0 rounded-lg flex items-center justify-center ${
        dark ? "bg-white p-1 shadow-sm" : ""
      }`}
    >
      <GenMedMark className={dark ? "w-9 h-8" : "w-10 h-9 sm:w-11 sm:h-10"} />
    </div>
    <div className="leading-none">
      <div className="flex items-start">
        <span
          className={`font-display text-[20px] sm:text-[22px] font-black tracking-[-0.03em] leading-none ${
            dark ? "text-white" : "text-[#D61F26]"
          }`}
        >
          GENMED
        </span>
        <span
          className={`text-[9px] font-bold ml-0.5 leading-none mt-0.5 ${
            dark ? "text-[#4ADE80]" : "text-[#0B8F2E]"
          }`}
        >
          ®
        </span>
      </div>
      <span
        className={`block text-[8.5px] sm:text-[9px] font-extrabold uppercase tracking-[0.06em] mt-0.5 ${
          dark ? "text-slate-200" : "text-[#112233]"
        }`}
      >
        Shoppes Pvt. Ltd.
      </span>
      {showTagline ? (
        <span
          className={`block text-[10px] font-bold mt-0.5 ${
            dark ? "text-[#86EFAC]" : "text-[#0B8F2E]"
          }`}
        >
          महंगाई से आज़ादी
        </span>
      ) : (
        <span
          className={`block text-[8px] font-semibold tracking-wider uppercase mt-0.5 ${
            dark ? "text-[#86EFAC]" : "text-[#0B8F2E]"
          }`}
        >
          ISO 9001:2015 Certified
        </span>
      )}
    </div>
  </div>
);
