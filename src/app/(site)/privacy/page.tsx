import type { Metadata } from "next";
import { Policy } from "@/components/site/policy";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <Policy
      title="Your privacy"
      intro="This website has no login, no advertising and no visitor tracking of its own."
      parts={[
        ["The demo", "Everything you type in the demo stays in your own browser. It is not sent to us. “Start again” in the demo clears what you did, and so does clearing your browser data."],
        ["The contact form", "The form only writes a message. Nothing reaches us until you send it yourself by WhatsApp or email, and then we use it only to reply to you."],
        ["Hosting", "The company that hosts this website may keep technical logs, such as IP addresses, to keep it running and safe."],
        ["The full version", "Hotels will store their guests’ details in StayFlow. Before that starts, this page will say what is kept, where, for how long and how it is deleted. Full Aadhaar numbers will not be kept."],
      ]}
    />
  );
}
