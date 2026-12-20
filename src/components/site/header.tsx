import Link from "next/link";
import { Mark } from "@/components/mark";
import { navigation, site } from "@/content/site";

export function Header() {
  return (
    <header className="wrap sticky top-0 z-20 flex h-[var(--bar)] items-center justify-between gap-6 bg-page">
      <Link href="/" className="flex min-h-11 items-center gap-2 text-2xl font-bold tracking-tight">
        <Mark className="h-6 text-green" />
        {site.name}
      </Link>
      <nav aria-label="Main" className="flex items-center gap-5 md:gap-8">
        {navigation.map((item) => (
          <Link key={item.href} href={item.href} className="flex min-h-11 items-center font-medium hover:text-green max-sm:hidden">
            {item.label}
          </Link>
        ))}
        <Link href="/demo" className="btn btn-green min-h-11 px-5">
          Try the demo
        </Link>
      </nav>
    </header>
  );
}
