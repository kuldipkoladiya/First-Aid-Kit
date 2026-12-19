"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";

interface PurchaseEntry {
  name: string;
  location: string;
  qty: number;
  time: string;
}

const PURCHASES: PurchaseEntry[] = [
  { name: "Rajesh Patel", location: "Ahmedabad, Gujarat", qty: 2, time: "Just now" },
  { name: "Priya Shah", location: "Surat, Gujarat", qty: 3, time: "1 min ago" },
  { name: "Vikram Desai", location: "Vadodara, Gujarat", qty: 1, time: "2 min ago" },
  { name: "Neha Joshi", location: "Rajkot, Gujarat", qty: 2, time: "3 min ago" },
  { name: "Kiran Mehta", location: "Gandhinagar, Gujarat", qty: 5, time: "2 min ago" },
  { name: "Hitesh Solanki", location: "Bhavnagar, Gujarat", qty: 1, time: "4 min ago" },
  { name: "Pooja Trivedi", location: "Jamnagar, Gujarat", qty: 2, time: "3 min ago" },
  { name: "Suresh Gohil", location: "Junagadh, Gujarat", qty: 3, time: "5 min ago" },
  { name: "Anjali Dave", location: "Anand, Gujarat", qty: 2, time: "1 min ago" },
  { name: "Manish Parmar", location: "Nadiad, Gujarat", qty: 1, time: "4 min ago" },
  { name: "Bhavna Rathod", location: "Bharuch, Gujarat", qty: 3, time: "2 min ago" },
  { name: "Dipak Choksi", location: "Navsari, Gujarat", qty: 2, time: "6 min ago" },
  { name: "Komal Panchal", location: "Vapi, Gujarat", qty: 1, time: "3 min ago" },
  { name: "Nitin Vaghela", location: "Valsad, Gujarat", qty: 5, time: "5 min ago" },
  { name: "Ritu Bhatt", location: "Mehsana, Gujarat", qty: 2, time: "2 min ago" },
  { name: "Ashok Makwana", location: "Morbi, Gujarat", qty: 3, time: "4 min ago" },
  { name: "Sejal Pandya", location: "Porbandar, Gujarat", qty: 1, time: "7 min ago" },
  { name: "Chirag Modi", location: "Bhuj, Gujarat", qty: 2, time: "3 min ago" },
  { name: "Swati Raval", location: "Gandhidham, Gujarat", qty: 5, time: "6 min ago" },
  { name: "Mahesh Chauhan", location: "Godhra, Gujarat", qty: 1, time: "4 min ago" },
  { name: "Disha Gandhi", location: "Palanpur, Gujarat", qty: 2, time: "2 min ago" },
  { name: "Jignesh Patel", location: "Surendranagar, Gujarat", qty: 3, time: "5 min ago" },
  { name: "Kajal Barot", location: "Veraval, Gujarat", qty: 1, time: "3 min ago" },
  { name: "Prakash Thakkar", location: "Patan, Gujarat", qty: 2, time: "4 min ago" },
  { name: "Hetal Jadeja", location: "Himatnagar, Gujarat", qty: 3, time: "2 min ago" },
  { name: "Sanjay Tank", location: "Amreli, Gujarat", qty: 1, time: "6 min ago" },
  { name: "Meena Darji", location: "Botad, Gujarat", qty: 2, time: "3 min ago" },
  { name: "Rohan Soni", location: "Dahod, Gujarat", qty: 5, time: "5 min ago" },
  { name: "Kavita Gamit", location: "Vyara, Gujarat", qty: 1, time: "2 min ago" },
  { name: "Hardik Patel", location: "Bardoli, Gujarat", qty: 3, time: "4 min ago" },
  { name: "Nisha Naik", location: "Ankleshwar, Gujarat", qty: 2, time: "3 min ago" },
  { name: "Bhavesh Kotecha", location: "Jetpur, Gujarat", qty: 1, time: "5 min ago" },
  { name: "Sonal Kansara", location: "Gondal, Gujarat", qty: 2, time: "2 min ago" },
  { name: "Tarun Prajapati", location: "Kalol, Gujarat", qty: 3, time: "4 min ago" },
  { name: "Payal Shukla", location: "Unjha, Gujarat", qty: 1, time: "6 min ago" },
  { name: "Paresh Upadhyay", location: "Siddhpur, Gujarat", qty: 2, time: "3 min ago" },
  { name: "Rekha Chaudhary", location: "Deesa, Gujarat", qty: 5, time: "5 min ago" },
  { name: "Krunal Vyas", location: "Modasa, Gujarat", qty: 1, time: "2 min ago" },
  { name: "Mitali Acharya", location: "Dwarka, Gujarat", qty: 2, time: "4 min ago" },
  { name: "Ramesh Bhoi", location: "Kheda, Gujarat", qty: 3, time: "3 min ago" },
  { name: "Shruti Parikh", location: "Adajan, Surat", qty: 2, time: "1 min ago" },
  { name: "Gaurav Patel", location: "Vesu, Surat", qty: 3, time: "2 min ago" },
  { name: "Divya Koradiya", location: "Katargam, Surat", qty: 1, time: "4 min ago" },
  { name: "Ketan Savani", location: "Varachha, Surat", qty: 5, time: "3 min ago" },
  { name: "Bhumi Patel", location: "Satellite, Ahmedabad", qty: 2, time: "2 min ago" },
  { name: "Smit Mehta", location: "Navrangpura, Ahmedabad", qty: 3, time: "4 min ago" },
  { name: "Riddhi Shah", location: "Maninagar, Ahmedabad", qty: 1, time: "3 min ago" },
  { name: "Yash Gajjar", location: "Bopal, Ahmedabad", qty: 2, time: "2 min ago" },
  { name: "Trupti Desai", location: "Alkapuri, Vadodara", qty: 3, time: "5 min ago" },
  { name: "Nirav Dholakia", location: "Kalawad Rd, Rajkot", qty: 2, time: "1 min ago" },
];

export default function PurchaseNotificationToast() {
  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;

    let hideTimer: ReturnType<typeof setTimeout>;
    const showNext = () => {
      setVisible(true);
      hideTimer = setTimeout(() => {
        setVisible(false);
      }, 4800);
    };

    // Show first notification quickly (after 3s), then every 10s
    const initialTimer = setTimeout(() => {
      showNext();
    }, 3000);

    const interval = setInterval(() => {
      setIdx((prev) => (prev + 1) % PURCHASES.length);
      showNext();
    }, 10000);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(hideTimer);
      clearInterval(interval);
    };
  }, [dismissed]);

  if (dismissed) return null;

  const entry = PURCHASES[idx];

  return (
    <div className="pointer-events-none fixed top-[108px] sm:top-[106px] left-3 right-3 sm:left-auto sm:right-5 z-40 flex justify-center sm:justify-end">
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={`${entry.name}-${idx}`}
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="pointer-events-auto flex items-center gap-3 bg-white border border-[#CBE0D1] rounded-2xl p-2.5 sm:p-3 shadow-[0_12px_32px_rgba(17,34,51,0.14)] w-full max-w-[320px]"
          >
            <img
              src="/images/genmed-hero.jpg"
              alt="GENMED First-Aid Kit"
              className="w-11 h-11 rounded-xl object-cover border border-[#D7E6EC] bg-white shrink-0"
            />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-[12px] font-extrabold text-[#112233] truncate">
                {entry.name}
              </p>
              <p className="text-[10.5px] text-slate-600 mt-0.5 truncate">
                from <strong className="text-[#112233]">{entry.location}</strong>
              </p>
              <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3 text-[#0B8F2E] shrink-0" />
                <span className="text-[#0B8F2E]">
                  Ordered {entry.qty} {entry.qty === 1 ? "Kit" : "Kits"}
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-400 font-medium">{entry.time}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Close notification"
              className="self-start p-1 rounded-full text-slate-400 hover:text-[#112233] hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
