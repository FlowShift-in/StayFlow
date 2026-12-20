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
import { Button, Drawer, ErrorText, Field, inputLook, More, roomLook } from "./ui";

type Run = (action: (hotel: Hotel) => Hotel) => boolean;

function amountFrom(text: string) {
  const amount = parseRupees(text);
  if (amount === null) throw new desk.HotelError("Enter an amount in rupees, such as 500.");
  return amount;
}

export function RoomDrawer({
  hotel,
  number,
  tip,
  onClose,
  onBook,
}: {
  hotel: Hotel;
  number: string;
  tip?: string;
  onClose: () => void;
  onBook: (room: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [closedId, setClosedId] = useState<string | null>(null);
  // The guide's tip goes away once something has been done.
  const [changesBefore] = useState(hotel.log.length);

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
      <p className="flex flex-wrap items-center gap-x-2">
        <span className={`size-4 rounded ${roomLook[status].dot}`} aria-hidden="true" />
        <strong className="font-semibold">{roomLook[status].word}</strong>
        <span className="text-soft">
          {type.name}, {formatRupees(type.rate)} a night
        </span>
      </p>
      <div className="mt-5 space-y-5">
        {tip && hotel.log.length === changesBefore && <p className="rounded-xl bg-green-pale px-4 py-3 font-medium">{tip}</p>}
        <ErrorText>{error}</ErrorText>

        {closed && !guest && (
          <>
            <p className="text-xl font-bold tracking-tight">{closed.guest.name} has checked out</p>
            <BillView hotel={hotel} stay={closed} bill={billFor(closed, closed.to)} />
            <Button onClick={() => window.print()}>Print the bill</Button>
          </>
        )}

        {guest && (
          <Staying
            hotel={hotel}
            stay={guest}
            run={run}
            onLeave={(settle) => {
              if (run((h) => desk.checkOut(settle(h), guest.id))) setClosedId(guest.id);
            }}
          />
        )}

        {!guest && room.condition !== "ready" && (
          <Button kind="main" className="w-full" onClick={() => run((h) => desk.setRoomCondition(h, number, "ready"))}>
            {room.condition === "cleaning" ? "Mark clean" : "Repair is done"}
          </Button>
        )}

        {!guest && arrival && <Arriving stay={arrival} run={run} ready={room.condition === "ready"} />}

        {status === "free" && (
          <>
            <Button kind="main" className="w-full" onClick={() => onBook(number)}>
              Book this room
            </Button>
            <More label="Not ready for guests?">
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => run((h) => desk.setRoomCondition(h, number, "cleaning"))}>Needs cleaning</Button>
                <Button onClick={() => run((h) => desk.setRoomCondition(h, number, "repair"))}>Needs repair</Button>
              </div>
            </More>
          </>
        )}

        {later.length > 0 && (
          <More label="Guests coming later">
            {later.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3">
                <p>
                  <span className="font-semibold">{s.guest.name}</span>
                  <span className="block text-soft">
                    {formatDate(s.from)} to {formatDate(s.to)}
                  </span>
                </p>
                <CancelBooking stay={s} run={run} />
              </div>
            ))}
          </More>
        )}
      </div>
    </Drawer>
  );
}

function Who({ stay }: { stay: Stay }) {
  const nights = nightsBetween(stay.from, stay.to);
  return (
    <div>
      <p className="text-xl font-bold tracking-tight">{stay.guest.name}</p>
      <p>
        {formatDate(stay.from)} to {formatDate(stay.to)}, {nights} {nights === 1 ? "night" : "nights"}
      </p>
    </div>
  );
}

function GuestFacts({ stay }: { stay: Stay }) {
  const facts: [string, string][] = [
    ["Phone", stay.guest.phone],
    ["Coming from", stay.guest.comingFrom || "Not given"],
    ["Booked by", stay.source],
    ["Rate", `${formatRupees(stay.rate)} a night`],
  ];
  if (stay.guest.id) facts.push(["ID", `${stay.guest.id.type} ending ${stay.guest.id.last4}`]);
  return (
    <More label="Guest details">
      <dl className="space-y-1.5">
        {facts.map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4">
            <dt className="text-soft">{name}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </More>
  );
}

/** Cancels a booking. An advance has to be given back first, so that step shows instead. */
function CancelBooking({ stay, run, noShow = false }: { stay: Stay; run: Run; noShow?: boolean }) {
  const advance = stay.payments.reduce((sum, p) => sum + p.amount, 0);
  if (advance > 0) {
    return <Button onClick={() => run((h) => desk.refundAdvance(h, stay.id, "Cash"))}>Give back {formatRupees(advance)} in cash</Button>;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {noShow && <Button onClick={() => run((h) => desk.closeBooking(h, stay.id, "no-show"))}>Did not come</Button>}
      <Button className="text-red" onClick={() => run((h) => desk.closeBooking(h, stay.id, "cancelled"))}>
        Cancel booking
      </Button>
    </div>
  );
}

function Arriving({ stay, run, ready }: { stay: Stay; run: Run; ready: boolean }) {
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run((h) => desk.checkIn(h, stay.id, { type: data.get("idType") as IdType, last4: String(data.get("last4") ?? "") }));
  };
  const advance = stay.payments.reduce((sum, p) => sum + p.amount, 0);
  return (
    <>
      <Who stay={stay} />
      {advance > 0 && <p>{formatRupees(advance)} is already paid in advance.</p>}
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="ID shown">
            <select name="idType" className={inputLook}>
              {ID_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Last 4 of the ID">
            <input name="last4" className={`${inputLook} uppercase`} maxLength={4} autoComplete="off" />
          </Field>
        </div>
        <Button type="submit" kind="main" className="w-full" disabled={!ready}>
          {ready ? "Check in" : "Get the room ready first"}
        </Button>
      </form>
      <More label="Take an advance">
        <PaymentForm stay={stay} run={run} />
      </More>
      <More label="Guest is not coming?">
        <CancelBooking stay={stay} run={run} noShow />
      </More>
      <GuestFacts stay={stay} />
    </>
  );
}

function Staying({
  hotel,
  stay,
  run,
  onLeave,
}: {
  hotel: Hotel;
  stay: Stay;
  run: Run;
  /** Takes or gives back the last money, then checks out, as one step. */
  onLeave: (settle: (hotel: Hotel) => Hotel) => void;
}) {
  const bill = desk.currentBill(hotel, stay);
  const { balance } = bill;
  const leavesToday = stay.to <= hotel.today;
  const [step, setStep] = useState<"leave" | "add" | null>(leavesToday ? "leave" : null);
  const [copied, setCopied] = useState(false);

  const copyMessage = async () => {
    const text = `Namaste ${stay.guest.name}, thank you for staying at ${hotel.name}, ${hotel.place}. Room ${stay.room}: total ${formatRupees(bill.total)}, paid ${formatRupees(bill.paid)}, to pay ${formatRupees(balance)}.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const addCharge = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const added = run((h) => desk.addCharge(h, stay.id, data.get("kind") as ChargeKind, amountFrom(String(data.get("amount") ?? ""))));
    if (added) setStep(leavesToday ? "leave" : null);
  };

  return (
    <>
      <Who stay={stay} />

      <div className="rounded-2xl bg-page p-5">
        <p className="font-medium">{balance < 0 ? "To give back" : "To pay"}</p>
        <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums" data-testid="to-pay">{formatRupees(Math.abs(balance))}</p>
        <p className="mt-1 text-soft tabular-nums">
          Bill {formatRupees(bill.total)}, paid {formatRupees(bill.paid)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button aria-expanded={step === "add"} className={step === "add" ? "bg-hover" : ""} onClick={() => setStep(step === "add" ? null : "add")}>
          Add to bill
        </Button>
        <Button aria-expanded={step === "leave"} className={step === "leave" ? "bg-hover" : ""} onClick={() => setStep(step === "leave" ? null : "leave")}>
          Check out
        </Button>
      </div>

      {step === "add" && (
        <form onSubmit={addCharge} className="space-y-4 rounded-2xl border border-line p-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="What">
              <select name="kind" className={inputLook}>
                {CHARGE_KINDS.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
            <Field label="Amount (₹)">
              <input name="amount" inputMode="decimal" className={inputLook} autoComplete="off" />
            </Field>
          </div>
          <Button type="submit" kind="main" className="w-full">
            Add
          </Button>
        </form>
      )}

      {step === "leave" && (
        <div className="rounded-2xl border border-line p-4">
          <p className="font-semibold">
            {balance > 0 && `How does the guest pay ${formatRupees(balance)}?`}
            {balance < 0 && `How do you give back ${formatRupees(-balance)}?`}
            {balance === 0 && "Everything is paid."}
          </p>
          {!leavesToday && <p className="mt-1 text-soft">Booked until {formatDate(stay.to)}. Checking out now ends the stay today.</p>}
          {balance === 0 ? (
            <Button kind="main" className="mt-4 w-full" onClick={() => onLeave((h) => h)}>
              Finish check out
            </Button>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((method) => (
                <Button
                  key={method}
                  kind="main"
                  onClick={() => onLeave((h) => (balance > 0 ? desk.addPayment(h, stay.id, method, balance) : desk.refundExtra(h, stay.id, method)))}
                >
                  {method}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <More label="See the full bill">
          <BillView hotel={hotel} stay={stay} bill={bill} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => window.print()}>Print</Button>
            <Button onClick={copyMessage}>{copied ? "Copied" : "Copy for WhatsApp"}</Button>
          </div>
        </More>
        <More label="Take some money now">
          <PaymentForm stay={stay} run={run} />
        </More>
        <More label="Stay longer">
          <p>Leaving on {formatDate(stay.to)}.</p>
          <Button onClick={() => run((h) => desk.extendStay(h, stay.id, addDays(stay.to > h.today ? stay.to : h.today, 1)))}>Add one more night</Button>
        </More>
        <GuestFacts stay={stay} />
      </div>
    </>
  );
}

function PaymentForm({ stay, run }: { stay: Stay; run: Run }) {
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const taken = run((h) => desk.addPayment(h, stay.id, data.get("method") as PaymentMethod, amountFrom(String(data.get("amount") ?? ""))));
    if (taken) form.reset();
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Paid by">
          <select name="method" className={inputLook}>
            {PAYMENT_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Amount (₹)">
          <input name="amount" inputMode="decimal" className={inputLook} autoComplete="off" />
        </Field>
      </div>
      <Button type="submit">Save payment</Button>
    </form>
  );
}
