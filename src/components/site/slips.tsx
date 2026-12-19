import { billFor } from "@/lib/hotel/bill";
import { formatDate } from "@/lib/hotel/dates";
import { dayReport, guestInRoom } from "@/lib/hotel/hotel";
import { formatRupees, rupees } from "@/lib/hotel/money";
import { sampleHotel } from "@/lib/hotel/sample";

// A fixed day, so the printed samples never change between visits.
const hotel = sampleHotel("2026-12-19");
const report = dayReport(hotel);
const stay = guestInRoom(hotel, "102")!;
const bill = billFor(stay, hotel.today);
const missing = rupees(200);

function Slip({ title, rows, shape }: { title: string; rows: [string, string][]; shape: string }) {
  return (
    <div className={`paper px-5 pb-8 pt-5 text-small ${shape}`}>
      <h3 className="text-body font-semibold">{title}</h3>
      <dl className="mt-4 space-y-1.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt>{label}</dt>
            <dd className="text-right font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Slips() {
  return (
    <div className="slips" tabIndex={0} role="group" aria-label="Sample papers from the demo hotel">
      <Slip
        title={`Bill for room ${stay.room}`}
        shape="min-h-[23rem]"
        rows={[
          ["Guest", stay.guest.name],
          ...bill.lines.map((l): [string, string] => [l.label, formatRupees(l.amount)]),
          ...bill.taxes.flatMap((t): [string, string][] => [
            [`CGST ${t.gstPercent / 2}%`, formatRupees(t.cgst)],
            [`SGST ${t.gstPercent / 2}%`, formatRupees(t.sgst)],
          ]),
          ["Total", formatRupees(bill.total)],
          ["Paid in advance", formatRupees(bill.paid)],
          ["To pay", formatRupees(bill.balance)],
        ]}
      />
      <Slip
        title="Cash drawer"
        shape="min-h-60 -rotate-1 origin-bottom"
        rows={[
          ["Opening cash", formatRupees(hotel.openingCash)],
          ["Cash taken today", formatRupees(report.received.Cash)],
          ["Should be there", formatRupees(report.cashExpected)],
          ["Counted", formatRupees(report.cashExpected - missing)],
          ["Short", formatRupees(missing)],
        ]}
      />
      <Slip
        title="Tonight’s report"
        shape="min-h-72"
        rows={[
          ["Rooms given", `${report.occupied} of ${report.sellable}`],
          ["Received", formatRupees(report.receivedTotal)],
          ["By UPI", formatRupees(report.received.UPI)],
          ["Still due", formatRupees(report.due)],
          ["Yet to arrive", String(report.arrivalsPending.length)],
          ["Yet to leave", String(report.leavingPending.length)],
        ]}
      />
      <Slip
        title="Guest register"
        shape="min-h-[19rem] rotate-1 origin-bottom"
        rows={[
          ["Name", stay.guest.name],
          ["From", stay.guest.comingFrom],
          ["ID", `${stay.guest.id!.type} ending ${stay.guest.id!.last4}`],
          ["Room", stay.room],
          ["Arrived", formatDate(stay.from, true)],
          ["Leaving", formatDate(stay.to, true)],
        ]}
      />
      <Slip
        title="For housekeeping"
        shape="min-h-56"
        rows={[
          ...hotel.rooms
            .filter((r) => r.condition === "cleaning")
            .map((r): [string, string] => [`Room ${r.number}`, "Clean now"]),
          ...report.leavingPending.map((s): [string, string] => [`Room ${s.room}`, "After check-out"]),
        ]}
      />
    </div>
  );
}
