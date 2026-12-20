import type { Metadata } from "next";
import { GuestRegister } from "@/components/demo/lists";

export const metadata: Metadata = { title: "Guests" };

/** The sample hotel lives in the visitor's browser, so there is nothing to draw before that. */
export const instant = false;

export default function Page() {
  return <GuestRegister />;
}
