import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MenuList } from "@/components/site/menu-row";
import { featureGroups } from "@/content/copy";
import { photos } from "@/content/photos";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Room board, bookings, check-in, GST bills, cash drawer and day report. See what is in the demo now and what comes at launch.",
};

const pictures = [photos.jaipur, photos.pichola, photos.jodhpur, photos.keyRack];

export default function Features() {
  return (
    <>
      <section className="wrap grid items-end gap-8 pb-16 pt-16 lg:grid-cols-12 lg:pt-24">
        <h1 className="display text-[clamp(2.75rem,6.5vw,6.5rem)] leading-[0.95] lg:col-span-7">
          Every feature, plainly
        </h1>
        <p className="max-w-[36ch] text-lead lg:col-span-5">
          “In the demo” means you can use it right now with the sample hotel. “At launch” means we are still building it
          for version 1.
        </p>
      </section>
      {featureGroups.map((group, i) => (
        <section key={group.name} className="wrap grid items-start gap-8 pb-16 lg:grid-cols-12 lg:pb-24">
          <div className={`lg:col-span-5 ${i % 2 ? "lg:order-2" : ""}`}>
            <h2 data-reveal className="display text-head">{group.name}</h2>
            <p data-reveal className="mt-5 max-w-[36ch] text-lead">{group.intro}</p>
            <div data-reveal className="mt-8 overflow-hidden">
              <Image src={pictures[i].src} alt={pictures[i].alt} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] w-full object-cover" />
            </div>
          </div>
          <div data-reveal className="paper scallop px-6 py-14 sm:px-12 lg:col-span-7">
            <MenuList items={group.items} level="h3" />
          </div>
        </section>
      ))}
      <section className="wrap grid gap-8 pt-12 lg:grid-cols-12">
        <h2 data-reveal className="display text-head lg:col-span-7">What version 1 leaves out</h2>
        <div data-reveal className="lg:col-span-5">
          <p className="text-lead">
            A booking website for your hotel, a restaurant counter, room QR codes, automatic WhatsApp messages and live
            links to booking sites. They come later, after the front desk is right.
          </p>
          <Link href="/demo" className="btn btn-jade mt-8">
            Try the demo
          </Link>
        </div>
      </section>
    </>
  );
}
