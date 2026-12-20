import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "./globals.css";

// latin-ext carries the rupee sign
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin", "latin-ext"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "StayFlow, simple hotel software you buy once",
    template: "%s | StayFlow",
  },
  description:
    "Rooms, bookings, check-in, GST bills and daily cash for Indian hotels, lodges and guest houses of 5 to 40 rooms. Try the sample hotel without signing up.",
};

export const viewport: Viewport = { themeColor: "#f3f6f3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={hanken.variable}>
      <body>{children}</body>
    </html>
  );
}
