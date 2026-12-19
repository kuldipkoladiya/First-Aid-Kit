"use client";

import React from "react";
import { motion } from "framer-motion";

interface KiteConfig {
  id: string;
  primary: string;
  secondary: string;
  size: number;
  top: string;
  duration: number;
  delay: number;
  direction: "right" | "left";
  className?: string;
}

function KiteSvg({ primary, secondary, size }: { primary: string; secondary: string; size: number }) {
  return (
    <svg
      width={size}
      height={size * 1.55}
      viewBox="0 0 60 93"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_4px_8px_rgba(17,34,51,0.12)]"
      aria-hidden="true"
    >
      {/* Trailing tail ribbon */}
      <path
        d="M30 55 C23 64, 37 72, 28 82 C24 86, 28 90, 31 92"
        stroke={primary}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      <path d="M23 57 L37 57 L30 50 Z" fill={secondary} />
      <path d="M30 4 L6 30 L30 30 Z" fill={primary} />
      <path d="M30 4 L54 30 L30 30 Z" fill={secondary} />
      <path d="M6 30 L30 53 L30 30 Z" fill={secondary} />
      <path d="M54 30 L30 53 L30 30 Z" fill={primary} />
      <path d="M30 4 V53" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.4" />
      <path
        d="M6 30 Q30 22 54 30"
        stroke="#FFFFFF"
        strokeOpacity="0.85"
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  );
}

const FLYING_KITES: KiteConfig[] = [
  {
    id: "red-top",
    primary: "#D61F26",
    secondary: "#FCD34D",
    size: 44,
    top: "2%",
    duration: 34,
    delay: -4,
    direction: "right",
  },
  {
    id: "green-sky",
    primary: "#0B8F2E",
    secondary: "#86EFAC",
    size: 38,
    top: "9%",
    duration: 40,
    delay: -18,
    direction: "left",
    className: "hidden sm:block",
  },
  {
    id: "amber-low",
    primary: "#F59E0B",
    secondary: "#FDE68A",
    size: 36,
    top: "76%",
    duration: 42,
    delay: -12,
    direction: "right",
    className: "hidden md:block",
  },
];

const MARGIN_KITES = [
  {
    id: "right-top",
    primary: "#D61F26",
    secondary: "#FDE047",
    size: 46,
    style: { top: "14%", right: "1.5%" },
    duration: 8.5,
    className: "hidden xl:block",
  },
  {
    id: "left-low",
    primary: "#0B8F2E",
    secondary: "#4ADE80",
    size: 40,
    style: { bottom: "14%", left: "1.5%" },
    duration: 9.5,
    className: "hidden xl:block",
  },
];

export default function FlyingKitesBg() {
  return (
    <div
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[5]"
      aria-hidden="true"
    >
      {/* Calm, slow gliding kites */}
      {FLYING_KITES.map((k) => (
        <motion.div
          key={k.id}
          className={`absolute left-0 opacity-65 ${k.className || ""}`}
          style={{ top: k.top }}
          initial={{
            x: k.direction === "right" ? "-8vw" : "104vw",
            y: 0,
            rotate: k.direction === "right" ? -10 : 10,
          }}
          animate={{
            x: k.direction === "right" ? ["-8vw", "104vw"] : ["104vw", "-8vw"],
            y: [0, -10, 6, -8, 0],
            rotate: k.direction === "right" ? [-10, -6, -12, -7, -10] : [10, 6, 12, 7, 10],
          }}
          transition={{
            duration: k.duration,
            delay: k.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <KiteSvg primary={k.primary} secondary={k.secondary} size={k.size} />
        </motion.div>
      ))}

      {/* Gentle swaying corner kites */}
      {MARGIN_KITES.map((k) => (
        <motion.div
          key={k.id}
          className={`absolute opacity-70 ${k.className || ""}`}
          style={k.style}
          animate={{
            y: [0, -10, 0],
            rotate: [-6, 4, -6],
          }}
          transition={{
            duration: k.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <KiteSvg primary={k.primary} secondary={k.secondary} size={k.size} />
        </motion.div>
      ))}
    </div>
  );
}
