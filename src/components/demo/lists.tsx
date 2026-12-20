"use client";

import { useState } from "react";
import { formatDate } from "@/lib/hotel/dates";
import { currentBill } from "@/lib/hotel/hotel";
import { formatRupees } from "@/lib/hotel/money";
import { toCsv } from "@/lib/hotel/csv";
import type { Stay, StayStatus } from "@/lib/hotel/types";
import { useDesk } from "./shell";
import { Button, inputLook, PageTitle } from "./ui";

const stayWords: Record<StayStatus, string> = {
  booked: "Booked",
  "in-house": "Staying",
  "checked-out": "Checked out",
  cancelled: "Cancelled",
  "no-show": "Did not come",
};

const tabs: { label: string; has: StayStatus[] }[] = [
  { label: "Staying", has: ["in-house"] },
  { label: "Coming", has: ["booked"] },
  { label: "Past", has: ["checked-out", "cancelled", "no-show"] },
];

const head = "py-2 pr-4 text-left font-medium text-soft";
const cell = "py-3 pr-4 align-top";

function matches(stay: Stay, search: string) {
  const text = `${stay.guest.name} ${stay.guest.phone} ${stay.room} ${stay.guest.comingFrom} ${stay.billNumber ?? ""}`;
  return text.toLowerCase().includes(search.trim().toLowerCase());
}

export function BookingsList() {
  const { hotel, open } = useDesk();
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");

  const inTab = (i: number) => hotel.stays.filter((s) => tabs[i].has.includes(s.status));
  const rows = inTab(tab)
    .filter((s) => matches(s, search))
    .sort((a, b) => a.from.localeCompare(b.from) || a.room.localeCompare(b.room));
  const soon = inTab(1).length;

  return (
    <>
      <PageTitle title="Bookings" note={`${soon} ${soon === 1 ? "guest is" : "guests are"} coming.`}>
        <Button kind="main" onClick={() => open({ kind: "booking" })}>
          New booking
        </Button>
      </PageTitle>
      <div className="mt-6 rounded-2xl bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Show" className="flex gap-1 rounded-xl bg-page p-1">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              aria-pressed={i === tab}
              onClick={() => setTab(i)}
              className={`min-h-11 rounded-lg px-3 font-semibold sm:px-4 ${i === tab ? "bg-white text-green" : "text-soft hover:text-ink"}`}
            >
              {t.label} {inTab(i).length}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Search name, phone, room or bill"
          placeholder="Name, phone, room or bill"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${inputLook} sm:max-w-72`}
        />
      </div>
      {rows.length === 0 ? (
        <p className="py-8">{search ? `Nothing here matches “${search}”.` : "No bookings here today."}</p>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {rows.map((s) => {
            const bill = currentBill(hotel, s);
            const closed = tab === 2;
            return (
              <li key={s.id} className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-x-4 gap-y-1 py-3 md:grid-cols-[3.5rem_1.4fr_1fr_11rem_5rem]">
                <span className="text-xl font-bold tabular-nums">{s.room}</span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{s.guest.name}</span>
                  <span className="text-soft">{s.guest.phone}</span>
                </span>
                <span className="col-start-2 whitespace-nowrap md:col-start-auto">
                  {formatDate(s.from)} to {formatDate(s.to)}
                  {closed && (
                    <span className="block text-soft">
                      {stayWords[s.status]}
                      {s.billNumber && `, ${s.billNumber}`}
                    </span>
                  )}
                </span>
                <span className="col-start-3 row-start-2 whitespace-nowrap text-right tabular-nums md:col-start-auto md:row-start-auto">
                  {closed
                    ? s.status === "checked-out" && formatRupees(bill.total)
                    : s.status === "booked"
                      ? `${formatRupees(bill.paid)} paid`
                      : bill.balance < 0
                        ? `${formatRupees(-bill.balance)} to return`
                        : bill.balance === 0
                          ? "Paid"
                          : `${formatRupees(bill.balance)} to pay`}
                </span>
                <span className="col-start-3 row-start-1 text-right md:col-start-auto md:row-start-auto">
                  {!closed && <Button onClick={() => open({ kind: "room", room: s.room })}>Open</Button>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      </div>
    </>
  );
}

const idText = (s: Stay) => (s.guest.id ? `${s.guest.id.type} ending ${s.guest.id.last4}` : "ID not given");

export function GuestRegister() {
  const { hotel } = useDesk();
  const rows = hotel.stays
    .filter((s) => s.status === "in-house" || s.status === "checked-out")
    .sort((a, b) => b.from.localeCompare(a.from) || a.room.localeCompare(b.room));
  const staying = rows.filter((s) => s.status === "in-house").length;

  const download = () => {
    const csv = toCsv([
      ["Name", "Phone", "Coming from", "ID type", "ID last 4", "Room", "Arrived", "Leaving", "Status"],
      ...rows.map((s) => [
        s.guest.name,
        s.guest.phone,
        s.guest.comingFrom,
        s.guest.id?.type ?? "",
        s.guest.id?.last4 ?? "",
        s.room,
        s.from,
        s.to,
        stayWords[s.status],
      ]),
    ]);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `guest-register-${hotel.today}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <PageTitle title="Guests" note={`${staying} ${staying === 1 ? "guest is" : "guests are"} in the hotel now.`}>
        <Button kind="main" onClick={download}>
          Download for Excel
        </Button>
      </PageTitle>
      <ul className="mt-6 divide-y divide-line rounded-2xl bg-white px-4 md:hidden">
        {rows.map((s) => (
          <li key={s.id} className="grid grid-cols-[3.5rem_1fr] py-4">
            <span className="text-xl font-bold tabular-nums">{s.room}</span>
            <span>
              <span className="block font-semibold">{s.guest.name}</span>
              <span className="block">{s.guest.phone}</span>
              <span className="block">
                {formatDate(s.from)} to {formatDate(s.to)}
              </span>
              <span className="block text-soft">From {s.guest.comingFrom || "a place not given"}</span>
              <span className="block text-soft">{idText(s)}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white p-6 max-md:hidden" tabIndex={0} role="group" aria-label="Guest list">
        <table className="w-full min-w-[46rem]">
          <thead>
            <tr className="border-b border-line">
              {["Guest", "Coming from", "ID", "Room", "Arrived", "Leaving", "Status"].map((h) => (
                <th key={h} scope="col" className={head}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((s) => (
              <tr key={s.id}>
                <td className={cell}>
                  <span className="block font-semibold">{s.guest.name}</span>
                  <span className="text-soft">{s.guest.phone}</span>
                </td>
                <td className={cell}>{s.guest.comingFrom || "Not given"}</td>
                <td className={cell}>{idText(s)}</td>
                <td className={`${cell} tabular-nums`}>{s.room}</td>
                <td className={cell}>{formatDate(s.from)}</td>
                <td className={cell}>{formatDate(s.to)}</td>
                <td className={cell}>{stayWords[s.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
