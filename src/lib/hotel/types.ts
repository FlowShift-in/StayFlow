import type { IsoDate } from "./dates";
import type { Paise } from "./money";

export type RoomType = { id: string; name: string; rate: Paise };
export type RoomCondition = "ready" | "cleaning" | "repair";
export type Room = {
  number: string;
  floor: number;
  typeId: string;
  condition: RoomCondition;
};

export const ID_TYPES = ["Aadhaar", "Driving licence", "Voter ID", "Passport"] as const;
export type IdType = (typeof ID_TYPES)[number];

export type Guest = {
  name: string;
  phone: string;
  comingFrom: string;
  /** Only the last four characters of an ID are ever kept. */
  id: { type: IdType; last4: string } | null;
};

export const PAYMENT_METHODS = ["Cash", "UPI", "Card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
/** A refund is a payment with a negative amount. Payments are never edited. */
export type Payment = { id: string; date: IsoDate; method: PaymentMethod; amount: Paise };

export const CHARGE_KINDS = ["Food and tea", "Extra bed", "Other service"] as const;
export type ChargeKind = (typeof CHARGE_KINDS)[number];
export type Charge = { id: string; date: IsoDate; kind: ChargeKind; amount: Paise };

export type StayStatus = "booked" | "in-house" | "checked-out" | "cancelled" | "no-show";
export type Stay = {
  id: string;
  room: string;
  guest: Guest;
  source: string;
  from: IsoDate;
  /** The morning the guest leaves. That night is free for someone else. */
  to: IsoDate;
  rate: Paise;
  status: StayStatus;
  charges: Charge[];
  payments: Payment[];
  billNumber: string | null;
};

export type LogEntry = { id: string; at: string; text: string };

export type Hotel = {
  name: string;
  place: string;
  today: IsoDate;
  roomTypes: RoomType[];
  rooms: Room[];
  stays: Stay[];
  openingCash: Paise;
  nextId: number;
  nextBill: number;
  log: LogEntry[];
};

export type BoardStatus =
  | "free"
  | "occupied"
  | "leaving"
  | "arriving"
  | "cleaning"
  | "repair";
