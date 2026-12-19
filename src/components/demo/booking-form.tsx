"use client";

import { useState } from "react";
import { addDays, isIsoDate } from "@/lib/hotel/dates";
import { addBooking, boardStatus, freeRooms, HotelError } from "@/lib/hotel/hotel";
import { formatRupees, parseRupees } from "@/lib/hotel/money";
import type { Hotel } from "@/lib/hotel/types";
import { change } from "./store";
import { Button, ErrorText, Field, inputLook } from "./ui";

const SOURCES = ["Walk-in", "Phone", "Booking.com", "MakeMyTrip", "Travel agent"];

export function BookingForm({
  hotel,
  room: startRoom,
  onBooked,
  onClose,
}: {
  hotel: Hotel;
  room?: string;
  onBooked: (room: string) => void;
  onClose: () => void;
}) {
  const [from, setFrom] = useState(hotel.today);
  const [to, setTo] = useState(addDays(hotel.today, 1));
  const [chosen, setChosen] = useState(startRoom ?? "");
  const [typedRate, setTypedRate] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const typeOf = (number: string) => {
    const typeId = hotel.rooms.find((r) => r.number === number)?.typeId;
    return hotel.roomTypes.find((t) => t.id === typeId);
  };

  const datesOk = isIsoDate(from) && isIsoDate(to) && from < to && from >= hotel.today;
  const free = datesOk ? freeRooms(hotel, from, to) : [];
  // For tonight, suggest a room that is empty and clean now before one still being vacated.
  const ready = from === hotel.today ? free.find((r) => boardStatus(hotel, r) === "free") : undefined;
  const room = free.some((r) => r.number === chosen) ? chosen : (ready ?? free[0])?.number ?? "";
  const rate = typedRate ?? String((typeOf(room)?.rate ?? 0) / 100);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    const problem = change((now) => {
      const paise = parseRupees(rate);
      if (paise === null) throw new HotelError("Enter the rate for one night, such as 1200.");
      return addBooking(now, {
        room,
        from,
        to,
        rate: paise,
        source: text("source"),
        guest: { name: text("name"), phone: text("phone"), comingFrom: text("comingFrom") },
      }).hotel;
    });
    setError(problem);
    if (problem) return;
    if (from === hotel.today) onBooked(room);
    else onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Arriving">
          <input
            type="date"
            className={inputLook}
            min={hotel.today}
            value={from}
            onChange={(e) => {
              const next = e.target.value;
              setFrom(next);
              if (isIsoDate(next) && next >= to) setTo(addDays(next, 1));
            }}
          />
        </Field>
        <Field label="Leaving">
          <input type="date" className={inputLook} min={isIsoDate(from) ? addDays(from, 1) : undefined} value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>
      <div className="grid gap-4">
        <Field label={datesOk ? `Room (${free.length} free)` : "Room"}>
          <select
            className={inputLook}
            value={room}
            disabled={free.length === 0}
            onChange={(e) => {
              setChosen(e.target.value);
              setTypedRate(null);
            }}
          >
            {free.length === 0 && <option value="">None free</option>}
            {free.map((r) => (
              <option key={r.number} value={r.number}>
                {r.number}, {typeOf(r.number)?.name} {formatRupees(typeOf(r.number)?.rate ?? 0)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Rate a night (₹, before GST)">
          <input className={`${inputLook} tabular-nums`} inputMode="decimal" value={rate} onChange={(e) => setTypedRate(e.target.value)} />
        </Field>
      </div>
      <Field label="Guest’s name">
        <input name="name" className={inputLook} maxLength={80} autoComplete="off" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone">
          <input name="phone" type="tel" className={inputLook} maxLength={18} autoComplete="off" />
        </Field>
        <Field label="Coming from">
          <input name="comingFrom" className={inputLook} maxLength={60} autoComplete="off" />
        </Field>
      </div>
      <Field label="Booked through">
        <select name="source" className={inputLook}>
          {SOURCES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <ErrorText>{error}</ErrorText>
      <Button type="submit" kind="main" className="w-full" disabled={!room}>
        Book {room && `room ${room}`}
      </Button>
    </form>
  );
}
