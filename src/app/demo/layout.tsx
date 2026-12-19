import type { Metadata } from "next";
import { Shell } from "@/components/demo/shell";

export const metadata: Metadata = {
  title: { default: "Demo hotel", template: "%s | StayFlow demo" },
  description: "A sample 20-room hotel. Book a room, check a guest in, add to the bill and count the cash.",
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
