import type { Metadata } from "next";
import { GuestRegister } from "@/components/demo/lists";

export const metadata: Metadata = { title: "Guest register" };

export default function Page() {
  return <GuestRegister />;
}
