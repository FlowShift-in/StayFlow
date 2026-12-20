import type { Metadata } from "next";
import Link from "next/link";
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
  ["Version 1 features", "Everything in our feature list, including the parts marked “Coming at launch”."],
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
      <section className="wrap pb-24 pt-12 lg:pt-20">
        <h1 className="title text-title">Pay once, keep it</h1>
        <p className="title mt-8 text-[clamp(4.5rem,15vw,13rem)] leading-none text-green tabular-nums">{inr(lifetimePrice)}</p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-8">
          <p className="max-w-[44ch] text-lead">
            For one hotel, with no monthly fee. This is the planned price, and taxes will be confirmed before sales open.
          </p>
          <Link href="/contact" className="btn btn-green">
            Write to us
          </Link>
        </div>
      </section>

      <section className="wrap grid gap-10 pb-24 lg:grid-cols-[2fr_3fr]">
        <h2 data-reveal className="title text-head">What you get</h2>
        <dl data-reveal className="grid gap-x-12 gap-y-9 rounded-3xl bg-white p-6 sm:grid-cols-2 sm:p-12">
          {covers.map(([name, detail]) => (
            <div key={name}>
              <dt className="text-lead font-semibold">{name}</dt>
              <dd className="mt-1">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap grid gap-10 pb-24 lg:grid-cols-[2fr_3fr]">
        <div data-reveal>
          <h2 className="title text-head">Against paying monthly</h2>
          <p className="mt-5 max-w-[34ch] text-lead">
            In the first year a {inr(typicalMonthly)} monthly plan costs less. Over three years or more, StayFlow does.
          </p>
        </div>
        <div data-reveal className="rounded-3xl bg-white p-6 sm:p-12">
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
                  <td className="text-right font-bold text-green">{inr(y.alone)}</td>
                  <td className="text-right">{inr(y.supported)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap grid gap-10 pb-16 lg:grid-cols-[2fr_3fr]">
        <div data-reveal>
          <h2 className="title text-head">What costs extra</h2>
          <p className="mt-5 max-w-[34ch] text-lead">None of these are in version 1. You will see a price before we offer them.</p>
        </div>
        <dl data-reveal className="grid gap-8 rounded-3xl bg-white p-6 sm:p-12">
          {extras.map(([name, detail]) => (
            <div key={name}>
              <dt className="text-lead font-semibold">{name}</dt>
              <dd className="mt-1">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
