import Image from "next/image";
import Link from "next/link";
import { Mark } from "@/components/mark";
import { Awning } from "@/components/site/awning";
import { KeyBoard } from "@/components/site/key-board";
import { MenuList } from "@/components/site/menu-row";
import { Moments } from "@/components/site/moments";
import { Slips } from "@/components/site/slips";
import { featureGroups, questions } from "@/content/copy";
import { photos } from "@/content/photos";
import { inr, site } from "@/content/site";

const menu = featureGroups.slice(0, 3).map((group) => ({ ...group, items: group.items.slice(0, 3) }));

const moments = [
  { photo: photos.jaipur, gap: "h-10", title: "The phone rings", text: "Someone wants two nights from Friday. Pick the dates and only the rooms that are really free come up." },
  { photo: photos.charleville, gap: "h-28", title: "The guest arrives", text: "Name, phone, where they came from and the last 4 of their ID. Take the advance and give the key." },
  { photo: photos.pichola, gap: "h-16", title: "Evening tea goes up", text: "Two teas and a plate of pakoras go on the room’s bill while the tray is still on the stairs." },
  { photo: photos.jodhpur, gap: "h-32", title: "The owner looks in", text: "From home or another town: rooms given, cash taken, money still due and who never came." },
  { photo: photos.keyRack, gap: "h-12", title: "The key comes back", text: "The bill is already added up, GST and all. Settle it, print it, and the room goes to cleaning." },
];

export default function Home() {
  return (
    <>
      <section className="grid gap-3 px-[var(--gutter)] lg:h-[calc(100svh-7rem)] lg:min-h-[35rem] lg:grid-cols-2">
        <div className="paper flex flex-col">
          <Awning />
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center sm:px-10 lg:py-5">
            <Mark className="h-16 text-green lg:h-[min(5rem,9svh)]" />
            <h1 className="display mt-8 max-w-[14ch] text-[clamp(2.75rem,5.2vw,5.25rem)] lg:mt-[3.5svh] lg:text-[clamp(2.75rem,min(5.2vw,9svh),5.25rem)] leading-[0.95]">
              Hotel software you buy once
            </h1>
            <p className="mt-8 max-w-[36ch] text-balance text-lead lg:mt-[3.5svh]">
              Rooms, check-in, GST bills and cash for Indian hotels and lodges of 5 to 40 rooms. No monthly fee.
            </p>
            <Link href="/demo" className="btn btn-ink mt-9 lg:mt-[3.5svh]">
              Try the demo
            </Link>
            <p className="mt-4">
              Planned at {inr(site.lifetimePrice)}.{" "}
              <Link href="/pricing" className="link">
                See what it covers
              </Link>
            </p>
          </div>
        </div>
        <KeyBoard />
      </section>

      <section className="wrap grid items-start gap-12 pt-[var(--section)] lg:grid-cols-12 lg:gap-8">
        <div data-reveal className="paper scallop px-6 py-14 sm:px-12 sm:py-20 lg:col-span-7">
          <h2 className="display text-center text-head">What you get</h2>
          {menu.map((group) => (
            <div key={group.name} className="mt-12">
              <h3 className="mb-5 text-lead font-semibold">{group.name}</h3>
              <MenuList items={group.items} />
            </div>
          ))}
        </div>
        <div className="grid gap-8 sm:max-lg:grid-cols-2 sm:max-lg:items-end lg:sticky lg:top-8 lg:col-span-5">
          <div data-reveal className="overflow-hidden sm:max-lg:row-span-2">
            <Image src={photos.keyRack.src} alt={photos.keyRack.alt} sizes="(min-width: 1024px) 40vw, 100vw" className="drift aspect-[5/4] w-full object-cover" />
          </div>
          <p data-reveal className="max-w-[30ch] self-end text-lead">
            One glance at the key rack used to tell you who was in. StayFlow keeps that glance and adds the bill behind it.
          </p>
          <Link data-reveal href="/features" className="link w-fit self-start text-lead">
            See every feature
          </Link>
        </div>
      </section>

      <section className="pt-[var(--section)]">
        <Moments title="One guest, start to finish">
          {moments.map((m, i) => (
            <article key={m.title} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <h3 className="text-lead font-semibold">{m.title}</h3>
              <p className="mt-2 min-h-[7.5em] text-bone">{m.text}</p>
              <div className={m.gap} />
              <Image src={m.photo.src} alt={m.photo.alt} sizes={`${Math.ceil((450 * m.photo.src.width) / m.photo.src.height)}px`} className="aspect-[4/5] w-full object-cover" />
            </article>
          ))}
        </Moments>
      </section>

      <section className="relative mt-[var(--section)] flex min-h-[110svh] flex-col justify-between overflow-hidden">
        <Image src={photos.jodhpur.src} alt={photos.jodhpur.alt} sizes="(min-width: 1024px) 100vw, 330vw" className="drift absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-ground/65" aria-hidden="true" />
        <div className="wrap relative grid pb-16 pt-24 lg:grid-cols-12">
          <div className="lg:col-span-8 lg:col-start-3">
            <h2 data-reveal className="display text-head">The papers write themselves</h2>
            <p data-reveal className="mt-6 max-w-[34ch] text-lead">
              These came out of the demo hotel. A missing ₹200 shows up the same night, not at the end of the month.
            </p>
          </div>
        </div>
        <div className="relative">
          <Slips />
        </div>
      </section>

      <section className="wrap grid gap-12 pt-[var(--section)] lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h2 data-reveal className="display text-head">One price</h2>
          <div data-reveal className="mt-8 overflow-hidden">
            <Image src={photos.pichola.src} alt={photos.pichola.alt} sizes="(min-width: 1024px) 82vw, 125vw" className="aspect-[16/9] lg:aspect-[4/5] w-full object-cover" />
          </div>
        </div>
        <div className="grid content-start gap-x-16 gap-y-12 sm:grid-cols-2 lg:col-span-8">
          <PriceGroup
            title="Pay once"
            rows={[["StayFlow for one property", inr(site.lifetimePrice), "Version 1 features, hosting and bug fixes, for as long as StayFlow runs."]]}
          />
          <PriceGroup
            title="Included for the first year"
            rows={[
              ["Support", inr(0), "Help with setting up and daily questions."],
              ["New features", inr(0), "Everything we add in that year."],
            ]}
          />
          <PriceGroup
            title="Only if you want it"
            rows={[["Support after year one", `${inr(site.supportPerYear)} a year`, "Includes new features. Skip it and your software keeps working."]]}
          />
          <div data-reveal>
            <p className="max-w-[36ch] text-lead">
              This is the planned price. Taxes and the final amount will be confirmed before sales open.
            </p>
            <Link href="/pricing" className="btn btn-jade mt-8">
              See the pricing
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-10 pt-[var(--section)] lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="display text-head lg:col-span-4">Good questions</h2>
        <div className="gap-14 sm:columns-2 lg:col-span-8">
          {questions.map((item) => (
            <p key={item.q} data-reveal className="mb-7 break-inside-avoid">
              <strong className="font-semibold">{item.q}</strong> {item.a}
            </p>
          ))}
        </div>
      </section>

      <section className="mt-[var(--section)] overflow-hidden bg-raised">
        <div className="wrap grid items-end gap-12 pt-24 lg:grid-cols-12 lg:gap-8">
          <p data-reveal className="max-w-[26ch] text-lead lg:col-span-4 lg:pb-16">
            We want to build StayFlow with a few hotels first. Tell us how your front desk works and what the register never gets right.
          </p>
          <div data-reveal className="lg:col-span-7 lg:col-start-6">
            <div className="paper -mb-10 rotate-1 px-6 pb-24 pt-14 text-center sm:px-12 lg:rotate-2">
              <h2 className="display text-head">Be one of the first</h2>
              <p className="mx-auto mt-5 max-w-[34ch]">Send your hotel’s name and number of rooms. There is nothing to pay now.</p>
              <Link href="/contact" className="btn btn-ink mt-8 w-full">
                Write to us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function PriceGroup({ title, rows }: { title: string; rows: [string, string, string][] }) {
  return (
    <div data-reveal>
      <h3 className="text-lead font-semibold">{title}</h3>
      <ul className="mt-5 space-y-6">
        {rows.map(([name, price, detail]) => (
          <li key={name}>
            <p className="flex items-baseline justify-between gap-6">
              <span>{name}</span>
              <span className="shrink-0 font-semibold tabular-nums">{price}</span>
            </p>
            <p className="mt-1 max-w-[36ch]">{detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
