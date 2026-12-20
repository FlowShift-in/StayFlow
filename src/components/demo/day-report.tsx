"use client";

import { useState } from "react";
import { dayReport } from "@/lib/hotel/hotel";
import { formatRupees, parseRupees } from "@/lib/hotel/money";
import { PAYMENT_METHODS } from "@/lib/hotel/types";
import { useDesk } from "./shell";
import { Field, inputLook, PageTitle } from "./ui";

const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
const panel = "rounded-2xl bg-white p-5 sm:p-6";
const title = "text-xl font-bold tracking-tight";
const big = "mt-1 text-4xl font-bold tracking-tight tabular-nums";

export function DayReport() {
  const { hotel } = useDesk();
  const [counted, setCounted] = useState("");
  const report = dayReport(hotel);
  const amount = parseRupees(counted);
  const gap = amount === null ? null : amount - report.cashExpected;

  return (
    <>
      <PageTitle title="Money" note={`Guests staying now still have to pay ${formatRupees(report.due)}.`} />
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className={panel}>
          <h2 className={title}>Received today</h2>
          <p className={big}>{formatRupees(report.receivedTotal)}</p>
          <dl className="mt-5 space-y-2 tabular-nums">
            {PAYMENT_METHODS.map((method) => (
              <div key={method} className="flex justify-between gap-4">
                <dt>{method}</dt>
                <dd className="font-semibold">{formatRupees(report.received[method])}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={panel}>
          <h2 className={title}>Cash that should be in the drawer</h2>
          <p className={big} data-testid="cash-expected">
            {formatRupees(report.cashExpected)}
          </p>
          <p className="mt-1 text-soft tabular-nums">
            {formatRupees(hotel.openingCash)} in the morning and {formatRupees(report.received.Cash)} taken today
          </p>
          <Field label="Count it and type what you have (₹)" className="mt-5 max-w-72">
            <input inputMode="decimal" autoComplete="off" value={counted} onChange={(e) => setCounted(e.target.value)} className={`${inputLook} tabular-nums`} />
          </Field>
          <p aria-live="polite" className="mt-3">
            {counted.trim() !== "" && amount === null && "Enter the amount in rupees, such as 2500."}
            {gap !== null && (
              <span className={`inline-block rounded-xl px-4 py-2 font-semibold ${gap === 0 ? "bg-green-pale" : gap < 0 ? "bg-red-pale text-red" : "bg-clean-pale"}`}>
                {gap === 0 ? "The cash is right" : gap < 0 ? `${formatRupees(-gap)} is missing` : `${formatRupees(gap)} too much`}
              </span>
            )}
          </p>
        </section>
      </div>

      <section className={`${panel} mt-4`}>
        <h2 className={title}>What happened today</h2>
        {hotel.log.length === 0 ? (
          <p className="mt-2 text-soft">Nothing yet. Each thing you do is written here with its time.</p>
        ) : (
          <ol className="mt-3 divide-y divide-line">
            {hotel.log.map((entry) => (
              <li key={entry.id} className="flex gap-5 py-2.5">
                <time dateTime={entry.at} className="w-20 shrink-0 text-soft tabular-nums">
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
