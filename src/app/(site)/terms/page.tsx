import type { Metadata } from "next";
import { Policy } from "@/components/site/policy";
import { inr, site } from "@/content/site";

export const metadata: Metadata = { title: "Terms" };

export default function Terms() {
  return (
    <Policy
      title="Terms of use"
      intro="StayFlow is not on sale yet. Today these terms cover the website and the demo. Full sale terms will replace them before anyone pays."
      parts={[
        ["The demo", "The demo hotel, its guests and its bills are made up. Please do not enter real guest details, and do not use a demo bill as a tax invoice."],
        ["What lifetime will mean", `One payment, planned at ${inr(site.lifetimePrice)}, for one property. Version 1 features, hosting and bug fixes are included for as long as StayFlow runs. Support and new features are included for the first year.`],
        ["If StayFlow ever closes", "Paying customers will be told in advance and given time to download all of their data."],
        ["Tax and police rules", "The hotel remains responsible for its GST returns, guest register and any reports the law asks for. StayFlow helps prepare them and does not file them."],
        ["Changes", "We may change this page while StayFlow is being built. The date on this page shows the latest version."],
      ]}
    />
  );
}
