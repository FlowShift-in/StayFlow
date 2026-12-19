import type { Bill } from "@/lib/hotel/bill";
import { formatDate } from "@/lib/hotel/dates";
import { formatRupees } from "@/lib/hotel/money";
import type { Hotel, Stay } from "@/lib/hotel/types";

export function BillView({ hotel, stay, bill }: { hotel: Hotel; stay: Stay; bill: Bill }) {
  const row = "flex justify-between gap-4 py-1";
  return (
    <section aria-label="Bill" className="print-bill rounded-lg border border-line p-4 tabular-nums">
      <div className="flex justify-between gap-4">
        <div>
          <p className="font-semibold">{hotel.name}</p>
          <p className="text-quiet">{hotel.place}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold">{stay.billNumber ?? "Bill so far"}</p>
          <p className="text-quiet">Demo, not a tax invoice</p>
        </div>
      </div>
      <p className="mt-3">
        {stay.guest.name}, room {stay.room}, from {formatDate(stay.from)}
      </p>
      <dl className="mt-3">
        {bill.lines.map((line, i) => (
          <div key={i} className={row}>
            <dt>{line.label}</dt>
            <dd>{formatRupees(line.amount)}</dd>
          </div>
        ))}
        {bill.taxes.map((tax) => (
          <div key={tax.gstPercent} className="text-quiet">
            <div className={row}>
              <dt>CGST {tax.gstPercent / 2}% on {formatRupees(tax.taxable)}</dt>
              <dd>{formatRupees(tax.cgst)}</dd>
            </div>
            <div className={row}>
              <dt>SGST {tax.gstPercent / 2}% on {formatRupees(tax.taxable)}</dt>
              <dd>{formatRupees(tax.sgst)}</dd>
            </div>
          </div>
        ))}
        {bill.roundOff !== 0 && (
          <div className={`${row} text-quiet`}>
            <dt>Round off</dt>
            <dd>{formatRupees(bill.roundOff)}</dd>
          </div>
        )}
        <div className={`${row} mt-1 border-t border-line pt-2 font-semibold`}>
          <dt>Total</dt>
          <dd>{formatRupees(bill.total)}</dd>
        </div>
        {stay.payments.map((p) => (
          <div key={p.id} className={row}>
            <dt>
              {p.amount > 0 ? "Paid" : "Refunded"} by {p.method}, {formatDate(p.date)}
            </dt>
            <dd>{formatRupees(-p.amount)}</dd>
          </div>
        ))}
        <div className={`${row} mt-1 border-t border-line pt-2 text-base font-semibold`}>
          <dt>{bill.balance < 0 ? "To refund" : "To pay"}</dt>
          <dd>{formatRupees(Math.abs(bill.balance))}</dd>
        </div>
      </dl>
    </section>
  );
}
