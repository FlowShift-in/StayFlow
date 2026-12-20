import Link from "next/link";
import { Mark } from "@/components/mark";
import { site } from "@/content/site";

const links = [
  ["/#features", "Features"],
  ["/pricing", "Pricing"],
  ["/contact", "Contact"],
  ["/terms", "Terms"],
  ["/privacy", "Privacy"],
  ["/refund", "Refunds"],
];

export function Footer() {
  return (
    <footer className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-12">
      <p className="flex items-center gap-2 font-medium">
        <Mark className="h-5 text-green" />© 2026 {site.name}. Made in India.
      </p>
      <ul className="flex flex-wrap gap-x-7">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="flex min-h-11 items-center hover:text-green">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </footer>
  );
}
