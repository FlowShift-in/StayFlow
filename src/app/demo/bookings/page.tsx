import type { Metadata } from "next";
import { BookingsList } from "@/components/demo/lists";

export const metadata: Metadata = { title: "Bookings" };

export default function Page() {
  return <BookingsList />;
}
