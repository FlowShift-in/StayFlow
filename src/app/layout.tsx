import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const erode = localFont({
  variable: "--font-erode",
  display: "swap",
  src: [
    { path: "../fonts/erode-400.woff2", weight: "400" },
    { path: "../fonts/erode-500.woff2", weight: "500" },
    { path: "../fonts/erode-600.woff2", weight: "600" },
  ],
});

const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "StayFlow, hotel software you buy once",
    template: "%s | StayFlow",
  },
  description:
    "Rooms, check-in, GST bills and the cash drawer for Indian hotels, lodges and guest houses of 5 to 40 rooms. Try the demo hotel without signing up.",
};

export const viewport: Viewport = { themeColor: "#161c1a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${erode.variable} ${plex.variable}`}>
      <body>{children}</body>
    </html>
  );
}
