import type { IsoDate } from "./dates";

/** Money is always a whole number of paise. Never store rupees with decimals. */
export type Paise = number;

export const rupees = (amount: number): Paise => Math.round(amount * 100);

export function formatRupees(paise: Paise): string {
  const whole = paise % 100 === 0;
  const text = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(paise) / 100);
  return `${paise < 0 ? "−" : ""}₹${text}`;
}

/** Reads what a person types, such as "1,200" or "450.50". Returns null if it is not an amount. */
export function parseRupees(text: string): Paise | null {
  const clean = text.replace(/[₹,\s]/g, "");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

type RoomGstRule = {
  from: IsoDate;
  /** Highest nightly rate that still gets the lower percent. */
  lowerUpTo: Paise;
  lower: number;
  higher: number;
};

/** Newest first. Add a rule when the law changes; old bills keep the rule of their date. */
const ROOM_GST_RULES: RoomGstRule[] = [
  { from: "2025-09-22", lowerUpTo: 7500_00, lower: 5, higher: 18 },
];

export function roomGstPercent(nightlyRate: Paise, date: IsoDate): number {
  const rule = ROOM_GST_RULES.find((r) => r.from <= date);
  if (!rule) throw new Error(`No room GST rule for ${date}`);
  return nightlyRate <= rule.lowerUpTo ? rule.lower : rule.higher;
}
