import type { Metadata } from "next";
import { Policy } from "@/components/site/policy";

export const metadata: Metadata = { title: "Refunds" };

export default function Refund() {
  return (
    <Policy
      title="Refunds"
      intro="Nothing is on sale yet, so there is nothing to refund. The rules will be printed here before the first sale."
      parts={[
        ["Before you pay", "The demo is free to use for as long as you like, with no signup."],
        ["What will be here", "How many days you have to ask for your money back, how to ask, and how long the refund takes."],
        ["Please note", "StayFlow is not taking any payments now. If someone asks you to pay for it, do not pay."],
      ]}
    />
  );
}
