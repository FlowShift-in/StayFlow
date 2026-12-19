import { nightsBetween, type IsoDate } from "./dates";
import { roomGstPercent, type Paise } from "./money";
import type { ChargeKind, Stay } from "./types";

export type BillLine = { label: string; amount: Paise; gstPercent: number };
export type TaxLine = { gstPercent: number; taxable: Paise; cgst: Paise; sgst: Paise };
export type Bill = {
  nights: number;
  lines: BillLine[];
  taxes: TaxLine[];
  subtotal: Paise;
  roundOff: Paise;
  total: Paise;
  paid: Paise;
  /** Positive: guest still owes. Negative: hotel must refund. */
  balance: Paise;
};

/** An extra bed is taxed like the room. The others are sample settings for the demo. */
function chargeGstPercent(kind: ChargeKind, roomPercent: number): number {
  if (kind === "Extra bed") return roomPercent;
  return kind === "Food and tea" ? 5 : 18;
}

/** The bill if the guest leaves on `leaving`. A stay is always at least one night. */
export function billFor(stay: Stay, leaving: IsoDate): Bill {
  const nights = Math.max(1, nightsBetween(stay.from, leaving));
  const roomPercent = roomGstPercent(stay.rate, stay.from);

  const lines: BillLine[] = [
    {
      label: `Room ${stay.room}, ${nights} ${nights === 1 ? "night" : "nights"}`,
      amount: stay.rate * nights,
      gstPercent: roomPercent,
    },
    ...stay.charges.map((c) => ({
      label: c.kind,
      amount: c.amount,
      gstPercent: chargeGstPercent(c.kind, roomPercent),
    })),
  ];

  const percents = [...new Set(lines.map((l) => l.gstPercent))].sort((a, b) => a - b);
  const taxes = percents.map((gstPercent) => {
    const taxable = lines
      .filter((l) => l.gstPercent === gstPercent)
      .reduce((sum, l) => sum + l.amount, 0);
    const half = Math.round((taxable * gstPercent) / 200);
    return { gstPercent, taxable, cgst: half, sgst: half };
  });

  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  const exact = subtotal + taxes.reduce((sum, t) => sum + t.cgst + t.sgst, 0);
  const total = Math.round(exact / 100) * 100;
  const paid = stay.payments.reduce((sum, p) => sum + p.amount, 0);

  return { nights, lines, taxes, subtotal, roundOff: total - exact, total, paid, balance: total - paid };
}
