import Image from "next/image";
import Link from "next/link";
import { photos } from "@/content/photos";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="wrap pb-[var(--gutter)] pt-[var(--section)]">
      <div className="paper scallop px-6 py-16 md:px-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-2">
          <div data-reveal>
            <h2 className="display text-head">Come and stay a while.</h2>
            <p className="mt-6 max-w-[34ch]">
              The demo hotel is open all night. Give out a key, print a bill and count the drawer.
            </p>
            <Link href="/demo" className="btn btn-ink mt-8">
              Try the demo
            </Link>
          </div>
          <div data-reveal className="flex justify-between gap-6">
            <ul className="space-y-1">
              {[
                ["/features", "Features"],
                ["/pricing", "Pricing"],
                ["/contact", "Contact"],
                ["/terms", "Terms"],
                ["/privacy", "Privacy"],
                ["/refund", "Refunds"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="link inline-block py-1.5">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="h-fit w-24 bg-white p-1.5 md:w-32">
              <Image src={photos.pichola.src} alt="" sizes="380px" className="aspect-[3/4] object-cover" />
            </div>
          </div>
        </div>
        <details className="mt-14 text-small">
          <summary className="link w-fit py-2">Photo credits</summary>
          <ul className="mt-3 space-y-1">
            {Object.values(photos).map((p) => (
              <li key={p.page}>
                <a href={p.page} className="link">{p.credit}</a> by {p.creator}, {p.license}
                {p.license.includes("SA") ? ", cropped" : ""}
              </li>
            ))}
          </ul>
        </details>
        <p className="mt-6 text-small">© 2026 {site.name}. Made in India.</p>
      </div>
    </footer>
  );
}
