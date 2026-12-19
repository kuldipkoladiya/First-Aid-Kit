import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0B8F2E",
};

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GENMED® First-Aid Kit — Complete Emergency Care | ISO 9001:2015 Certified",
  description:
    "Order the authentic GENMED® First-Aid Kit featuring Pain Relief Gel (30g), Povidone-Iodine Ointment (15g), Antiseptic Solution (100 ml), Bandage Strips (10 pcs), Cotton Wool (20g), Roll Bandage, Scissors & Adhesive Tape. महंगाई से आज़ादी. Direct Razorpay payment with instant WhatsApp order confirmation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F4F9FB] text-[#112233] selection:bg-[#0B8F2E]/15 selection:text-[#112233]">
        {children}
      </body>
    </html>
  );
}
