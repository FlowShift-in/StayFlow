"use client";

import { useState } from "react";
import { billFor } from "@/lib/hotel/bill";
import { addDays, formatDate, nightsBetween } from "@/lib/hotel/dates";
import * as desk from "@/lib/hotel/hotel";
import { formatRupees, parseRupees } from "@/lib/hotel/money";
import {
  CHARGE_KINDS,
  ID_TYPES,
  PAYMENT_METHODS,
  type ChargeKind,
  type Hotel,
  type IdType,
  type PaymentMethod,
  type Stay,
} from "@/lib/hotel/types";
import { BillView } from "./bill-view";
import { change } from "./store";
import { Button, Drawer, ErrorText, Field, inputLook, statusWords } from "./ui";

type Run = (action: (hotel: Hotel) => Hotel) => boolean;

function amountFrom(text: string) {
  const amount = parseRupees(text);
  if (amount === null) throw new desk.HotelError("Enter an amount in rupees, such as 500.");
  return amount;
}

export function RoomDrawer({
  hotel,
  number,
  onClose,
  onBook,
}: {
  hotel: Hotel;
  number: string;
  onClose: () => void;
  onBook: (room: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [closedId, setClosedId] = useState<string | null>(null);

  const room = desk.findRoom(hotel, number);
  const type = hotel.roomTypes.find((t) => t.id === room.typeId)!;
  const status = desk.boardStatus(hotel, room);
  const guest = desk.guestInRoom(hotel, number);
  const arrival = desk.arrivalFor(hotel, number);
  const closed = closedId ? desk.findStay(hotel, closedId) : null;
  const later = hotel.stays
    .filter((s) => s.room === number && s.status === "booked" && s.id !== arrival?.id)
    .sort((a, b) => a.from.localeCompare(b.from));

  const run: Run = (action) => {
    const problem = change(action);
    setError(problem);
    return problem === null;
  };

  return (
    <Drawer title={`Room ${number}`} onClose={onClose}>
      <p>
        {type.name}, {formatRupees(type.rate)} a night. <strong className="font-semibold">{statusWords[status]}</strong>
      </p>
      <div className="mt-5 space-y-6">
        <ErrorText>{error}</ErrorText>

        {closed && !guest && (
          <>
            <BillView hotel={hotel} stay={closed} bill={billFor(closed, closed.to)} />
            <Button onClick={() => window.print()}>Print bill</Button>
          </>
        )}

        {guest && (
          <Staying
            hotel={hotel}
            stay={guest}
            run={run}
            onCheckOut={() => {
              if (run((h) => desk.checkOut(h, guest.id))) setClosedId(guest.id);
            }}
          />
        )}

        {!guest && arrival && <Arriving stay={arrival} run={run} ready={room.condition === "ready"} />}

        {status === "free" && (
          <div className="flex flex-wrap gap-2">
            <Button kind="main" onClick={() => onBook(number)}>
              Give this room
            </Button>
            <Button onClick={() => run((h) => desk.setRoomCondition(h, number, "cleaning"))}>Send to cleaning</Button>
            <Button onClick={() => run((h) => desk.setRoomCondition(h, number, "repair"))}>Under repair</Button>
          </div>
        )}
        {!guest && room.condition !== "ready" && (
          <Button kind="main" onClick={() => run((h) => desk.setRoomCondition(h, number, "ready"))}>
            {room.condition === "cleaning" ? "Cleaned, room is ready" : "Repaired, room is ready"}
          </Button>
        )}

        {later.length > 0 && (
          <section>
            <h3 className="font-semibold">Booked next</h3>
            <ul className="mt-2 divide-y divide-line">
              {later.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-4 py-2">
                  <span>
                    {s.guest.name}
                    <span className="block text-quiet">
                      {formatDate(s.from)} to {formatDate(s.to)}
                    </span>
                  </span>
                  <CloseBooking stay={s} run={run} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Drawer>
  );
}

function StayFacts({ stay }: { stay: Stay }) {
  const nights = nightsBetween(stay.from, stay.to);
  return (
    <div>
      <p className="text-lg font-semibold">{stay.guest.name}</p>
      <p>
        {formatDate(stay.from)} to {formatDate(stay.to)}, {nights} {nights === 1 ? "night" : "nights"} at {formatRupees(stay.rate)}
      </p>
      <p className="text-quiet">
        {stay.guest.phone}
        {stay.guest.comingFrom && `, from ${stay.guest.comingFrom}`}. Booked by {stay.source.toLowerCase() === "walk-in" ? "walk-in" : stay.source}.
        {stay.guest.id && ` ${stay.guest.id.type} ending ${stay.guest.id.last4}.`}
      </p>
    </div>
  );
}

/** Cancels a booking. An advance has to be given back first, so that step shows instead. */
function CloseBooking({ stay, run, noShow = false }: { stay: Stay; run: Run; noShow?: boolean }) {
  const advance = stay.payments.reduce((sum, p) => sum + p.amount, 0);
  if (advance > 0) {
    return (
      <Button onClick={() => run((h) => desk.refundAdvance(h, stay.id, "Cash"))}>
        Refund {formatRupees(advance)} in cash
      </Button>
    );
  }
  return (
    <>
      {noShow && <Button onClick={() => run((h) => desk.closeBooking(h, stay.id, "no-show"))}>Did not come</Button>}
      <Button kind="danger" onClick={() => run((h) => desk.closeBooking(h, stay.id, "cancelled"))}>
        Cancel booking
      </Button>
    </>
  );
}

function Arriving({ stay, run, ready }: { stay: Stay; run: Run; ready: boolean }) {
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run((h) =>
      desk.checkIn(h, stay.id, { type: data.get("idType") as IdType, last4: String(data.get("last4") ?? "") }),
    );
  };
  const advance = stay.payments.reduce((sum, p) => sum + p.amount, 0);
  return (
    <>
      <StayFacts stay={stay} />
      <p>Advance paid: {formatRupees(advance)}</p>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="ID shown">
            <select name="idType" className={inputLook}>
              {ID_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Last 4 characters only">
            <input name="last4" className={`${inputLook} uppercase`} maxLength={4} autoComplete="off" />
          </Field>
        </div>
        <Button type="submit" kind="main" className="w-full" disabled={!ready}>
          {ready ? "Check in and give the key" : "Room must be ready first"}
        </Button>
      </form>
      <PaymentForm stay={stay} run={run} due={0} label="Take an advance" />
      <div className="flex flex-wrap gap-2">
        <CloseBooking stay={stay} run={run} noShow />
      </div>
    </>
  );
}

function Staying({ hotel, stay, run, onCheckOut }: { hotel: Hotel; stay: Stay; run: Run; onCheckOut: () => void }) {
  const bill = desk.currentBill(hotel, stay);
  const [copied, setCopied] = useState(false);

  const copyMessage = async () => {
    const text = `Namaste ${stay.guest.name}, thank you for staying at ${hotel.name}, ${hotel.place}. Room ${stay.room}: total ${formatRupees(bill.total)}, paid ${formatRupees(bill.paid)}, to pay ${formatRupees(bill.balance)}.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const addCharge = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const done = run((h) =>
      desk.addCharge(h, stay.id, data.get("kind") as ChargeKind, amountFrom(String(data.get("amount") ?? ""))),
    );
    if (done) form.reset();
  };

  return (
    <>
      <StayFacts stay={stay} />
      <BillView hotel={hotel} stay={stay} bill={bill} />

      {bill.balance > 0 && <PaymentForm key={bill.balance} stay={stay} run={run} due={bill.balance} label="Take payment" main />}
      {bill.balance < 0 && (
        <div className="space-y-2">
          <p>The guest has paid {formatRupees(-bill.balance)} more than the bill up to today.</p>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((method) => (
              <Button key={method} onClick={() => run((h) => desk.refundExtra(h, stay.id, method))}>
                Refund by {method}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button kind={bill.balance === 0 ? "main" : "plain"} disabled={bill.balance !== 0} onClick={onCheckOut}>
          {bill.balance === 0 ? "Check out" : "Check out after the bill is settled"}
        </Button>
        <Button onClick={copyMessage}>{copied ? "Copied" : "Copy WhatsApp message"}</Button>
      </div>

      <form onSubmit={addCharge}>
        <h3 className="font-semibold">Add to the bill</h3>
        <div className="mt-2 flex items-end gap-2">
          <Field label="What" className="flex-1">
            <select name="kind" className={inputLook}>
              {CHARGE_KINDS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </Field>
          <Field label="Amount (₹)" className="w-28">
            <input name="amount" inputMode="decimal" className={inputLook} autoComplete="off" />
          </Field>
          <Button type="submit">Add</Button>
        </div>
      </form>

      <div>
        <h3 className="font-semibold">Leaving on {formatDate(stay.to)}</h3>
        <Button
          className="mt-2"
          onClick={() => run((h) => desk.extendStay(h, stay.id, addDays(stay.to > h.today ? stay.to : h.today, 1)))}
        >
          Stay one more night
        </Button>
      </div>
    </>
  );
}

function PaymentForm({ stay, run, due, label, main = false }: { stay: Stay; run: Run; due: number; label: string; main?: boolean }) {
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const done = run((h) =>
      desk.addPayment(h, stay.id, data.get("method") as PaymentMethod, amountFrom(String(data.get("amount") ?? ""))),
    );
    if (done) form.reset();
  };
  return (
    <form onSubmit={submit}>
      <h3 className="font-semibold">{label}</h3>
      <div className="mt-2 flex items-end gap-2">
        <Field label="Paid by" className="flex-1">
          <select name="method" className={inputLook}>
            {PAYMENT_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Amount (₹)" className="w-28">
          <input name="amount" inputMode="decimal" defaultValue={due > 0 ? due / 100 : ""} className={inputLook} autoComplete="off" />
        </Field>
        <Button type="submit" kind={main ? "main" : "plain"}>
          Take
        </Button>
      </div>
    </form>
  );
}
