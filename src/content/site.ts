/** Facts used across the website. Change them here only. */
export const site = {
  name: "StayFlow",
  /** Planned launch price in rupees. Not final until sales open. */
  lifetimePrice: 19_999,
  supportPerYear: 2_999,
  /** What a typical monthly plan costs, used in the comparison on the pricing page. */
  typicalMonthly: 999,
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || null,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null,
};

export const inr = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export const navigation = [
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];
