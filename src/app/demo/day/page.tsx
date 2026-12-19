import type { Metadata } from "next";
import { DayReport } from "@/components/demo/day-report";

export const metadata: Metadata = { title: "Day report" };

export default function Page() {
  return <DayReport />;
}
