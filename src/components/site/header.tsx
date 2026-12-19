import Link from "next/link";
import { Mark } from "@/components/mark";
import { navigation, site } from "@/content/site";

export function Header() {
  return (
    <header className="wrap flex flex-wrap items-center justify-between gap-x-6 py-4">
      <Link href="/" className="display flex items-center gap-2.5 py-2 text-[1.75rem] leading-none">
        <Mark className="h-7 text-jade" />
        {site.name}
      </Link>
      <nav aria-label="Main" className="flex items-center gap-x-5 sm:gap-x-8">
        {navigation.map((item) => (
          <Link key={item.href} href={item.href} className="link py-2 decoration-transparent hover:decoration-current max-sm:text-small">
            {item.label}
          </Link>
        ))}
        <Link href="/demo" className="btn btn-jade max-md:hidden">
          Try the demo
        </Link>
      </nav>
    </header>
  );
}
