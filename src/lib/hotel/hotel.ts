import { billFor, type Bill } from "./bill";
import { addDays, formatDate, isIsoDate, nightsBetween, type IsoDate } from "./dates";
import { formatRupees, type Paise } from "./money";
import type {
  BoardStatus,
  ChargeKind,
  Guest,
  Hotel,
  IdType,
  PaymentMethod,
  Room,
  Stay,
} from "./types";

/** A rule the front desk broke, with a message that can be shown as it is. */
export class HotelError extends Error {}

const fail = (message: string): never => {
  throw new HotelError(message);
};

/* ---------- Reading ---------- */

export const findStay = (hotel: Hotel, id: string): Stay =>
  hotel.stays.find((s) => s.id === id) ?? fail("This booking no longer exists.");

export const findRoom = (hotel: Hotel, number: string): Room =>
  hotel.rooms.find((r) => r.number === number) ?? fail(`There is no room ${number}.`);

export const guestInRoom = (hotel: Hotel, number: string): Stay | undefined =>
  hotel.stays.find((s) => s.room === number && s.status === "in-house");

/** A booking whose guest should have come by today and has not. */
export const arrivalFor = (hotel: Hotel, number: string): Stay | undefined =>
  hotel.stays.find(
    (s) =>
      s.room === number && s.status === "booked" && s.from <= hotel.today && s.to > hotel.today,
  );

export function boardStatus(hotel: Hotel, room: Room): BoardStatus {
  const guest = guestInRoom(hotel, room.number);
  if (guest) return guest.to <= hotel.today ? "leaving" : "occupied";
  if (room.condition !== "ready") return room.condition;
  return arrivalFor(hotel, room.number) ? "arriving" : "free";
}

/** Nights are half-open: one guest may leave on the day the next one comes. */
export function clashFor(
  hotel: Hotel,
  room: string,
  from: IsoDate,
  to: IsoDate,
  ignoreStayId?: string,
): Stay | undefined {
  return hotel.stays.find((s) => {
    if (s.room !== room || s.id === ignoreStayId) return false;
    if (s.status !== "booked" && s.status !== "in-house") return false;
    return s.from < to && from < s.to;
  });
}

export function freeRooms(hotel: Hotel, from: IsoDate, to: IsoDate): Room[] {
  return hotel.rooms.filter(
    (r) => r.condition !== "repair" && !clashFor(hotel, r.number, from, to),
  );
}

/** The bill as it stands: to today for a guest in the room, to the planned date before that. */
export function currentBill(hotel: Hotel, stay: Stay): Bill {
  return billFor(stay, stay.status === "in-house" ? hotel.today : stay.to);
}

export type DayReport = {
  occupied: number;
  sellable: number;
  arrivalsPending: Stay[];
  leavingPending: Stay[];
  received: Record<PaymentMethod, Paise>;
  receivedTotal: Paise;
  due: Paise;
  cashExpected: Paise;
};

export function dayReport(hotel: Hotel): DayReport {
  const inHouse = hotel.stays.filter((s) => s.status === "in-house");
  const received: Record<PaymentMethod, Paise> = { Cash: 0, UPI: 0, Card: 0 };
  for (const stay of hotel.stays) {
    for (const p of stay.payments) if (p.date === hotel.today) received[p.method] += p.amount;
  }
  return {
    occupied: inHouse.length,
    sellable: hotel.rooms.filter((r) => r.condition !== "repair").length,
    arrivalsPending: hotel.stays.filter(
      (s) => s.status === "booked" && s.from <= hotel.today && s.to > hotel.today,
    ),
    leavingPending: inHouse.filter((s) => s.to <= hotel.today),
    received,
    receivedTotal: received.Cash + received.UPI + received.Card,
    due: inHouse.reduce((sum, s) => sum + Math.max(0, currentBill(hotel, s).balance), 0),
    cashExpected: hotel.openingCash + received.Cash,
  };
}

/* ---------- Changing: every function returns a new hotel ---------- */

function logged(hotel: Hotel, text: string): Hotel {
  const entry = { id: `L${hotel.nextId}`, at: new Date().toISOString(), text };
  return { ...hotel, nextId: hotel.nextId + 1, log: [entry, ...hotel.log] };
}

const replaceStay = (hotel: Hotel, stay: Stay): Hotel => ({
  ...hotel,
  stays: hotel.stays.map((s) => (s.id === stay.id ? stay : s)),
});

const setCondition = (hotel: Hotel, number: string, condition: Room["condition"]): Hotel => ({
  ...hotel,
  rooms: hotel.rooms.map((r) => (r.number === number ? { ...r, condition } : r)),
});

export type NewStay = {
  room: string;
  from: IsoDate;
  to: IsoDate;
  rate: Paise;
  source: string;
  guest: Omit<Guest, "id">;
};

export function addBooking(hotel: Hotel, input: NewStay): { hotel: Hotel; stayId: string } {
  const name = input.guest.name.trim();
  const phone = input.guest.phone.replace(/[\s-]/g, "");
  if (!name) fail("Enter the guest’s name.");
  if (!/^\+?\d{10,13}$/.test(phone)) fail("Enter a phone number with at least 10 digits.");
  if (!isIsoDate(input.from) || !isIsoDate(input.to)) fail("Choose both dates.");
  if (input.from < hotel.today) fail("The arrival date has already passed.");
  if (nightsBetween(input.from, input.to) < 1) fail("The guest must leave after they arrive.");
  if (!Number.isInteger(input.rate) || input.rate <= 0) fail("Enter the rate for one night.");

  const room = findRoom(hotel, input.room);
  if (room.condition === "repair") fail(`Room ${room.number} is under repair.`);
  const clash = clashFor(hotel, room.number, input.from, input.to);
  if (clash) {
    fail(
      `Room ${room.number} is taken by ${clash.guest.name} from ${formatDate(clash.from)} to ${formatDate(clash.to)}.`,
    );
  }

  const stay: Stay = {
    id: `S${hotel.nextId}`,
    room: room.number,
    guest: { name, phone, comingFrom: input.guest.comingFrom.trim(), id: null },
    source: input.source,
    from: input.from,
    to: input.to,
    rate: input.rate,
    status: "booked",
    charges: [],
    payments: [],
    billNumber: null,
  };
  const next = { ...hotel, nextId: hotel.nextId + 1, stays: [...hotel.stays, stay] };
  return {
    hotel: logged(next, `Booked room ${stay.room} for ${name}, ${formatDate(stay.from)} to ${formatDate(stay.to)}`),
    stayId: stay.id,
  };
}

export function checkIn(
  hotel: Hotel,
  stayId: string,
  id: { type: IdType; last4: string },
): Hotel {
  const stay = findStay(hotel, stayId);
  if (stay.status !== "booked") fail("This guest is already checked in or the booking is closed.");
  if (stay.from > hotel.today) fail(`This booking starts on ${formatDate(stay.from)}.`);
  if (stay.to <= hotel.today) fail("The dates of this booking have passed.");
  const inside = guestInRoom(hotel, stay.room);
  if (inside) fail(`${inside.guest.name} has not left room ${stay.room} yet.`);
  if (findRoom(hotel, stay.room).condition !== "ready") fail(`Room ${stay.room} is not ready yet.`);
  const last4 = id.last4.trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(last4)) fail("Enter only the last 4 characters of the ID.");
  return logged(
    replaceStay(hotel, {
      ...stay,
      status: "in-house",
      guest: { ...stay.guest, id: { type: id.type, last4 } },
    }),
    `Checked in ${stay.guest.name} to room ${stay.room}`,
  );
}

function openStay(hotel: Hotel, stayId: string): Stay {
  const stay = findStay(hotel, stayId);
  if (stay.status !== "booked" && stay.status !== "in-house") fail("This bill is closed.");
  return stay;
}

export function addCharge(hotel: Hotel, stayId: string, kind: ChargeKind, amount: Paise): Hotel {
  const stay = openStay(hotel, stayId);
  if (stay.status !== "in-house") fail("Check the guest in before adding charges.");
  if (!Number.isInteger(amount) || amount <= 0) fail("Enter an amount above zero.");
  const charge = { id: `C${hotel.nextId}`, date: hotel.today, kind, amount };
  return logged(
    replaceStay(
      { ...hotel, nextId: hotel.nextId + 1 },
      { ...stay, charges: [...stay.charges, charge] },
    ),
    `Added ${kind.toLowerCase()} ${formatRupees(amount)} to room ${stay.room}`,
  );
}

function recordPayment(hotel: Hotel, stay: Stay, method: PaymentMethod, amount: Paise): Hotel {
  const payment = { id: `P${hotel.nextId}`, date: hotel.today, method, amount };
  return logged(
    replaceStay(
      { ...hotel, nextId: hotel.nextId + 1 },
      { ...stay, payments: [...stay.payments, payment] },
    ),
    amount > 0
      ? `Received ${formatRupees(amount)} by ${method} for room ${stay.room}`
      : `Refunded ${formatRupees(-amount)} by ${method} for room ${stay.room}`,
  );
}

export function addPayment(
  hotel: Hotel,
  stayId: string,
  method: PaymentMethod,
  amount: Paise,
): Hotel {
  const stay = openStay(hotel, stayId);
  if (!Number.isInteger(amount) || amount <= 0) fail("Enter an amount above zero.");
  return recordPayment(hotel, stay, method, amount);
}

/** Gives back exactly what was overpaid, never more. */
export function refundExtra(hotel: Hotel, stayId: string, method: PaymentMethod): Hotel {
  const stay = openStay(hotel, stayId);
  const { balance } = currentBill(hotel, stay);
  if (balance >= 0) fail("There is nothing to refund.");
  return recordPayment(hotel, stay, method, balance);
}

export function checkOut(hotel: Hotel, stayId: string): Hotel {
  const stay = findStay(hotel, stayId);
  if (stay.status !== "in-house") fail("This guest is not checked in.");
  const { balance } = currentBill(hotel, stay);
  if (balance > 0) fail(`${formatRupees(balance)} is still to be paid.`);
  if (balance < 0) fail(`Refund ${formatRupees(-balance)} before check-out.`);
  const billNumber = `SF-${String(hotel.nextBill).padStart(4, "0")}`;
  const closed = replaceStay(
    { ...hotel, nextBill: hotel.nextBill + 1 },
    // The bill counted at least one night, so the closed dates say the same.
    { ...stay, status: "checked-out", to: hotel.today > stay.from ? hotel.today : addDays(stay.from, 1), billNumber },
  );
  return logged(
    setCondition(closed, stay.room, "cleaning"),
    `Checked out ${stay.guest.name} from room ${stay.room}, bill ${billNumber}`,
  );
}

export function closeBooking(hotel: Hotel, stayId: string, as: "cancelled" | "no-show"): Hotel {
  const stay = findStay(hotel, stayId);
  if (stay.status !== "booked") fail("Only a booking that has not started can be cancelled.");
  if (as === "no-show" && stay.from > hotel.today) fail("This guest is not due yet.");
  if (stay.payments.reduce((sum, p) => sum + p.amount, 0) !== 0) {
    fail("An advance was taken. Refund it before closing this booking.");
  }
  return logged(
    replaceStay(hotel, { ...stay, status: as }),
    `${as === "cancelled" ? "Cancelled" : "Marked no-show:"} ${stay.guest.name}, room ${stay.room}`,
  );
}

/** Returns the whole advance of a booking that will not happen. */
export function refundAdvance(hotel: Hotel, stayId: string, method: PaymentMethod): Hotel {
  const stay = findStay(hotel, stayId);
  if (stay.status !== "booked") fail("Only the advance of an unused booking can be returned here.");
  const paid = stay.payments.reduce((sum, p) => sum + p.amount, 0);
  if (paid <= 0) fail("No advance was taken.");
  return recordPayment(hotel, stay, method, -paid);
}

export function extendStay(hotel: Hotel, stayId: string, to: IsoDate): Hotel {
  const stay = openStay(hotel, stayId);
  if (!isIsoDate(to) || to <= stay.from || to < hotel.today) fail("Choose a later date.");
  const clash = clashFor(hotel, stay.room, stay.from, to, stay.id);
  if (clash) fail(`Room ${stay.room} is booked for ${clash.guest.name} from ${formatDate(clash.from)}.`);
  return logged(
    replaceStay(hotel, { ...stay, to }),
    `Changed leaving date of ${stay.guest.name}, room ${stay.room}, to ${formatDate(to)}`,
  );
}

export function setRoomCondition(hotel: Hotel, number: string, condition: Room["condition"]): Hotel {
  const room = findRoom(hotel, number);
  if (guestInRoom(hotel, number)) fail(`A guest is staying in room ${number}.`);
  if (condition === "repair" && arrivalFor(hotel, number)) {
    fail(`A guest is due in room ${number} today.`);
  }
  if (room.condition === condition) return hotel;
  const words = { ready: "ready", cleaning: "for cleaning", repair: "under repair" } as const;
  return logged(setCondition(hotel, number, condition), `Marked room ${number} ${words[condition]}`);
}
