import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Awning } from "@/components/site/awning";
import { photos } from "@/content/photos";
import { inr, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Pricing",
  description: `StayFlow is planned at ${inr(site.lifetimePrice)} once for one property, with no monthly fee.`,
};

const { lifetimePrice, supportPerYear, typicalMonthly } = site;
const years = [1, 3, 5].map((n) => ({
  n,
  monthly: typicalMonthly * 12 * n,
  alone: lifetimePrice,
  supported: lifetimePrice + supportPerYear * (n - 1),
}));

const covers: [string, string][] = [
  ["One property", "Any number of rooms and staff at one address."],
  ["Version 1 features", "Everything on the features page, including the parts marked “At launch”."],
  ["Hosting and bug fixes", "For as long as StayFlow runs."],
  ["Support and new features", `Included for the first year, then ${inr(supportPerYear)} a year if you want it.`],
  ["Your data", "Download it at any time. If we ever close, you get notice and time to take everything out."],
];

const extras: [string, string][] = [
  ["Live links to booking sites", "The companies behind them charge every month, so this will be a monthly extra."],
  ["Automatic WhatsApp", "WhatsApp charges for messages, so you would pay for what you send."],
  ["A second property", "Needs its own licence."],
];

export default function Pricing() {
  return (
    <>
      <section className="grid gap-3 px-[var(--gutter)] lg:grid-cols-2">
        <div className="paper flex flex-col">
          <Awning />
          <div className="flex flex-1 flex-col justify-center px-6 py-16 sm:px-12 lg:py-24">
            <h1 className="display text-[clamp(2.5rem,5vw,5rem)] leading-[0.95]">Pay once, keep it</h1>
            <p className="mt-8 text-[clamp(3.25rem,8vw,7.5rem)] font-medium leading-none tracking-tight tabular-nums">
              {inr(lifetimePrice)}
            </p>
            <p className="mt-6 max-w-[34ch] text-lead">
              For one property, with no monthly fee. Planned price; taxes to be confirmed before sales open.
            </p>
            <Link href="/contact" className="btn btn-ink mt-9 w-fit">
              Write to us
            </Link>
          </div>
        </div>
        <div className="relative min-h-72 overflow-hidden">
          <Image src={photos.jaipur.src} alt={photos.jaipur.alt} priority sizes="(min-width: 1024px) 75vw, 110vw" className="drift absolute inset-0 size-full object-cover" />
        </div>
      </section>

      <section className="wrap grid gap-10 pt-[var(--section)] lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h2 data-reveal className="display text-head">What lifetime covers</h2>
          <div data-reveal className="mt-8 overflow-hidden">
            <Image src={photos.charleville.src} alt={photos.charleville.alt} sizes="(min-width: 1024px) 35vw, 100vw" className="aspect-[16/10] w-full object-cover" />
          </div>
        </div>
        <dl className="grid content-start gap-x-14 gap-y-9 sm:grid-cols-2 lg:col-span-8">
          {covers.map(([name, detail]) => (
            <div key={name} data-reveal>
              <dt className="text-lead font-semibold">{name}</dt>
              <dd className="mt-2 max-w-[36ch]">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap pt-[var(--section)]">
        <div data-reveal className="paper scallop px-6 py-16 sm:px-12 lg:py-20">
          <h2 className="display text-head">Against paying monthly</h2>
          <p className="mt-5 max-w-[52ch] text-lead">
            In the first year a {inr(typicalMonthly)} monthly plan costs less. Over three years or more, StayFlow does.
          </p>
          <div className="mt-10">
            <table className="w-full table-fixed text-left tabular-nums">
              <thead>
                <tr className="align-bottom [&>th]:pb-4 [&>th]:font-semibold [&>th+th]:pl-3">
                  <th scope="col" className="w-[22%]">Total after</th>
                  <th scope="col" className="text-right">Monthly plan</th>
                  <th scope="col" className="text-right">StayFlow</th>
                  <th scope="col" className="text-right">With yearly support</th>
                </tr>
              </thead>
              <tbody className="sm:text-lead">
                {years.map((y) => (
                  <tr key={y.n} className="[&>*]:py-3">
                    <th scope="row" className="font-medium">
                      {y.n} {y.n === 1 ? "year" : "years"}
                    </th>
                    <td className="text-right">{inr(y.monthly)}</td>
                    <td className="text-right font-semibold">{inr(y.alone)}</td>
                    <td className="text-right">{inr(y.supported)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-10 pt-[var(--section)] lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h2 data-reveal className="display text-head">What costs extra</h2>
          <p data-reveal className="mt-5 max-w-[32ch]">
            None of these are in version 1. We will publish a price before offering them.
          </p>
        </div>
        <dl className="grid gap-9 lg:col-span-8">
          {extras.map(([name, detail]) => (
            <div key={name} data-reveal className="grid gap-2 sm:grid-cols-2 sm:gap-14">
              <dt className="text-lead font-semibold">{name}</dt>
              <dd className="max-w-[40ch]">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
