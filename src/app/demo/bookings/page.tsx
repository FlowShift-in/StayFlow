import type { Metadata } from "next";
import { BookingsList } from "@/components/demo/lists";

export const metadata: Metadata = { title: "Bookings" };

/** The sample hotel lives in the visitor's browser, so there is nothing to draw before that. */
export const instant = false;

export default function Page() {
  return <BookingsList />;
}
