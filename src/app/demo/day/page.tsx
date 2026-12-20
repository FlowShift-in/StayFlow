import type { Metadata } from "next";
import { DayReport } from "@/components/demo/day-report";

export const metadata: Metadata = { title: "Money" };

/** The sample hotel lives in the visitor's browser, so there is nothing to draw before that. */
export const instant = false;

export default function Page() {
  return <DayReport />;
}
