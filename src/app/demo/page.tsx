import type { Metadata } from "next";
import { Today } from "@/components/demo/today";

export const metadata: Metadata = { title: "Today" };

/** The sample hotel lives in the visitor's browser, so there is nothing to draw before that. */
export const instant = false;

export default function Page() {
  return <Today />;
}
