"use client";

import { useState } from "react";
import { dayReport } from "@/lib/hotel/hotel";
import { formatRupees, parseRupees } from "@/lib/hotel/money";
import { PAYMENT_METHODS } from "@/lib/hotel/types";
import { useDesk } from "./shell";
import { Field, inputLook, PageTitle } from "./ui";

const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });

export function DayReport() {
  const { hotel } = useDesk();
  const [counted, setCounted] = useState("");
  const report = dayReport(hotel);
  const amount = parseRupees(counted);
  const gap = amount === null ? null : amount - report.cashExpected;

  const facts: [string, string][] = [
    ["Rooms given", `${report.occupied} of ${report.sellable}`],
    ["Received today", formatRupees(report.receivedTotal)],
    ["Still due from guests", formatRupees(report.due)],
    ["Yet to arrive", String(report.arrivalsPending.length)],
    ["Yet to leave", String(report.leavingPending.length)],
  ];
  const row = "flex justify-between gap-4 py-2";

  return (
    <>
      <PageTitle
        title="Day report"
        finding={`${formatRupees(report.receivedTotal)} came in today and ${formatRupees(report.due)} is still due from guests staying now.`}
      />
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-5">
        {facts.map(([label, value], i) => (
          <div key={label} className={`bg-sheet p-4 ${i === 0 ? "max-md:col-span-2" : ""}`}>
            <dt className="text-quiet">{label}</dt>
            <dd className="mt-1 text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-line p-5">
          <h2 className="text-base font-semibold">Cash drawer</h2>
          <dl className="mt-2 divide-y divide-line tabular-nums">
            <div className={row}>
              <dt>Cash in the morning</dt>
              <dd>{formatRupees(hotel.openingCash)}</dd>
            </div>
            <div className={row}>
              <dt>Cash taken today, less refunds</dt>
              <dd>{formatRupees(report.received.Cash)}</dd>
            </div>
            <div className={`${row} font-semibold`}>
              <dt>Should be in the drawer</dt>
              <dd>{formatRupees(report.cashExpected)}</dd>
            </div>
          </dl>
          <Field label="Cash you counted (₹)" className="mt-4 max-w-52">
            <input inputMode="decimal" autoComplete="off" value={counted} onChange={(e) => setCounted(e.target.value)} className={`${inputLook} tabular-nums`} />
          </Field>
          <p aria-live="polite" className="mt-3 min-h-9">
            {counted.trim() !== "" && amount === null && "Enter the amount in rupees, such as 2500."}
            {gap !== null && (
              <span
                className={`inline-block rounded-md px-3 py-1.5 font-semibold ${
                  gap === 0 ? "bg-green-pale" : gap < 0 ? "bg-red-pale text-red-ink" : "bg-amber-pale text-amber-ink"
                }`}
              >
                {gap === 0 ? "The drawer is right" : gap < 0 ? `${formatRupees(-gap)} short` : `${formatRupees(gap)} extra`}
              </span>
            )}
          </p>
        </section>

        <section className="rounded-lg border border-line p-5">
          <h2 className="text-base font-semibold">Received today</h2>
          <dl className="mt-2 divide-y divide-line tabular-nums">
            {PAYMENT_METHODS.map((method) => (
              <div key={method} className={row}>
                <dt>{method}</dt>
                <dd>{formatRupees(report.received[method])}</dd>
              </div>
            ))}
            <div className={`${row} font-semibold`}>
              <dt>Total</dt>
              <dd>{formatRupees(report.receivedTotal)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-6 rounded-lg border border-line p-5">
        <h2 className="text-base font-semibold">What changed today</h2>
        {hotel.log.length === 0 ? (
          <p className="mt-2 text-quiet">Nothing yet. Every booking, payment and refund you make is written here with its time.</p>
        ) : (
          <ol className="mt-2 divide-y divide-line">
            {hotel.log.map((entry) => (
              <li key={entry.id} className="flex gap-5 py-2">
                <time dateTime={entry.at} className="w-20 shrink-0 text-quiet tabular-nums">
                  {time.format(new Date(entry.at))}
                </time>
                {entry.text}
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
