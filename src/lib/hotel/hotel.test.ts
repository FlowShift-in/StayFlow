import { describe, expect, it } from "vitest";
import { billFor } from "./bill";
import { toCsv } from "./csv";
import { addDays, nightsBetween, todayInIndia } from "./dates";
import * as h from "./hotel";
import { formatRupees, parseRupees, roomGstPercent, rupees } from "./money";
import { sampleHotel } from "./sample";
import type { Hotel, Stay } from "./types";

const TODAY = "2026-12-19";
const fresh = (): Hotel => sampleHotel(TODAY);
const id = { type: "Aadhaar", last4: "1234" } as const;

const book = (hotel: Hotel, over: Partial<h.NewStay> = {}) =>
  h.addBooking(hotel, {
    room: "105",
    from: TODAY,
    to: addDays(TODAY, 2),
    rate: rupees(1200),
    source: "Walk-in",
    guest: { name: "Test Guest", phone: "9000000001", comingFrom: "Pune" },
    ...over,
  });

const stayIn = (hotel: Hotel, room: string): Stay => h.guestInRoom(hotel, room)!;

describe("dates", () => {
  it("counts nights across month, year and leap day", () => {
    expect(nightsBetween("2026-12-31", "2027-01-02")).toBe(2);
    expect(nightsBetween("2028-02-28", "2028-03-01")).toBe(2);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(() => addDays("2026-02-30", 1)).toThrow();
  });
  it("uses the Indian date, not the device date", () => {
    expect(todayInIndia(new Date("2026-12-19T19:00:00Z"))).toBe("2026-12-20");
    expect(todayInIndia(new Date("2026-12-19T18:00:00Z"))).toBe("2026-12-19");
  });
});

describe("money and GST", () => {
  it("formats and reads Indian amounts", () => {
    expect(formatRupees(rupees(123456))).toBe("₹1,23,456");
    expect(formatRupees(-45050)).toBe("−₹450.50");
    expect(parseRupees("₹1,200")).toBe(120000);
    expect(parseRupees("450.5")).toBe(45050);
    for (const bad of ["", "abc", "-5", "1.234", "1e5"]) expect(parseRupees(bad)).toBeNull();
  });
  it("changes slab just above 7,500 a night", () => {
    expect(roomGstPercent(rupees(7500), TODAY)).toBe(5);
    expect(roomGstPercent(rupees(7500) + 1, TODAY)).toBe(18);
  });
  it("adds a mixed bill exactly", () => {
    // Suite 8,200 at 18% + food 1,250 at 5% = 9,450 + 1,476 + 62.50 = 10,988.50
    const bill = billFor(stayIn(fresh(), "306"), TODAY);
    expect(bill.subtotal).toBe(rupees(9450));
    expect(bill.taxes).toEqual([
      { gstPercent: 5, taxable: rupees(1250), cgst: 3125, sgst: 3125 },
      { gstPercent: 18, taxable: rupees(8200), cgst: rupees(738), sgst: rupees(738) },
    ]);
    expect(bill.total).toBe(rupees(10989));
    expect(bill.roundOff).toBe(50);
    expect(bill.balance).toBe(rupees(5989));
  });
  it("always adds up, and is in whole rupees, for every sample stay", () => {
    for (const stay of fresh().stays) {
      const b = billFor(stay, stay.to);
      const tax = b.taxes.reduce((sum, t) => sum + t.cgst + t.sgst, 0);
      expect(b.subtotal + tax + b.roundOff).toBe(b.total);
      expect(b.taxes.reduce((sum, t) => sum + t.taxable, 0)).toBe(b.subtotal);
      expect(b.total % 100).toBe(0);
      expect(b.total - b.paid).toBe(b.balance);
    }
  });
});

describe("double booking", () => {
  it("has no clash inside the sample hotel", () => {
    const hotel = fresh();
    for (const s of hotel.stays) {
      if (s.status !== "booked" && s.status !== "in-house") continue;
      expect(h.clashFor(hotel, s.room, s.from, s.to, s.id)).toBeUndefined();
    }
  });
  it("refuses every kind of overlap", () => {
    const base = book(fresh(), { from: addDays(TODAY, 5), to: addDays(TODAY, 8) }).hotel;
    for (const [from, to] of [[5, 8], [4, 6], [7, 9], [6, 7], [4, 9]]) {
      expect(() => book(base, { from: addDays(TODAY, from), to: addDays(TODAY, to) })).toThrow(/taken by/);
    }
  });
  it("allows one guest to arrive on the day another leaves", () => {
    const base = book(fresh(), { from: addDays(TODAY, 5), to: addDays(TODAY, 8) }).hotel;
    expect(() => book(base, { from: addDays(TODAY, 8), to: addDays(TODAY, 9) })).not.toThrow();
    expect(() => book(base, { from: addDays(TODAY, 4), to: addDays(TODAY, 5) })).not.toThrow();
  });
  it("frees the room after a cancellation and blocks extending into a booking", () => {
    const first = book(fresh());
    const open = h.closeBooking(first.hotel, first.stayId, "cancelled");
    expect(() => book(open)).not.toThrow();
    const next = book(first.hotel, { from: addDays(TODAY, 2), to: addDays(TODAY, 4) }).hotel;
    expect(() => h.extendStay(next, first.stayId, addDays(TODAY, 3))).toThrow(/is booked for/);
  });
  it("only offers rooms that can really be booked", () => {
    const hotel = fresh();
    const offered = h.freeRooms(hotel, TODAY, addDays(TODAY, 1));
    expect(offered.length).toBeGreaterThan(0);
    expect(offered.map((r) => r.number)).not.toContain("203");
    for (const r of offered) {
      expect(() => book(hotel, { room: r.number, to: addDays(TODAY, 1) })).not.toThrow();
    }
  });
});

describe("booking input", () => {
  it("refuses bad details", () => {
    const guest = { name: "A", phone: "9000000001", comingFrom: "" };
    expect(() => book(fresh(), { guest: { ...guest, name: "  " } })).toThrow(/name/);
    expect(() => book(fresh(), { guest: { ...guest, phone: "12345" } })).toThrow(/phone/);
    expect(() => book(fresh(), { from: addDays(TODAY, -1) })).toThrow(/passed/);
    expect(() => book(fresh(), { to: TODAY })).toThrow(/leave after/);
    expect(() => book(fresh(), { to: "" })).toThrow(/dates/);
    expect(() => book(fresh(), { rate: 0 })).toThrow(/rate/);
    expect(() => book(fresh(), { room: "203" })).toThrow(/repair/);
  });
});

describe("a full stay", () => {
  it("goes from booking to a clean room with the money counted once", () => {
    const start = fresh();
    const before = h.dayReport(start);
    const made = book(start);
    let hotel = h.checkIn(made.hotel, made.stayId, id);
    expect(h.boardStatus(hotel, h.findRoom(hotel, "105"))).toBe("occupied");
    hotel = h.addCharge(hotel, made.stayId, "Food and tea", rupees(200));
    expect(() => h.checkOut(hotel, made.stayId)).toThrow(/still to be paid/);

    const due = h.currentBill(hotel, stayIn(hotel, "105")).balance;
    expect(due).toBe(rupees(1470)); // (1,200 + 200) + 5%
    hotel = h.addPayment(hotel, made.stayId, "Cash", due);
    hotel = h.checkOut(hotel, made.stayId);

    const stay = h.findStay(hotel, made.stayId);
    expect(stay.status).toBe("checked-out");
    expect(stay.billNumber).toBe("SF-0142");
    expect(h.currentBill(hotel, stay).total).toBe(due); // the closed bill does not change
    expect(h.boardStatus(hotel, h.findRoom(hotel, "105"))).toBe("cleaning");
    expect(h.dayReport(hotel).cashExpected - before.cashExpected).toBe(due);
    expect(() => h.checkOut(hotel, made.stayId)).toThrow();
    expect(() => h.addPayment(hotel, made.stayId, "Cash", 100)).toThrow(/closed/);

    hotel = h.setRoomCondition(hotel, "105", "ready");
    expect(h.boardStatus(hotel, h.findRoom(hotel, "105"))).toBe("free");
    expect(start).toEqual(fresh()); // nothing was changed in place
  });
  it("refunds exactly what was overpaid", () => {
    const made = book(fresh());
    let hotel = h.checkIn(made.hotel, made.stayId, id);
    hotel = h.addPayment(hotel, made.stayId, "UPI", rupees(2000));
    expect(() => h.checkOut(hotel, made.stayId)).toThrow(/Refund ₹740/);
    hotel = h.refundExtra(hotel, made.stayId, "Cash");
    expect(h.currentBill(hotel, stayIn(hotel, "105")).balance).toBe(0);
    expect(() => h.refundExtra(hotel, made.stayId, "Cash")).toThrow(/nothing/);
    expect(() => h.checkOut(hotel, made.stayId)).not.toThrow();
  });
  it("returns an advance before a booking is cancelled", () => {
    let hotel = fresh();
    const stay = h.arrivalFor(hotel, "101")!;
    expect(() => h.closeBooking(hotel, stay.id, "no-show")).toThrow(/advance/);
    hotel = h.refundAdvance(hotel, stay.id, "Cash");
    hotel = h.closeBooking(hotel, stay.id, "no-show");
    expect(h.boardStatus(hotel, h.findRoom(hotel, "101"))).toBe("free");
    expect(h.dayReport(hotel).cashExpected).toBe(h.dayReport(fresh()).cashExpected - rupees(500));
  });
});

describe("check-in", () => {
  it("needs a ready, empty room on the right day and keeps only 4 ID characters", () => {
    const hotel = fresh();
    const due = h.arrivalFor(hotel, "101")!;
    expect(() => h.checkIn(hotel, due.id, { type: "Aadhaar", last4: "123456789012" })).toThrow(/last 4/);
    const dirty = h.setRoomCondition(hotel, "101", "cleaning");
    expect(() => h.checkIn(dirty, due.id, id)).toThrow(/not ready/);
    const later = book(hotel, { from: addDays(TODAY, 1), to: addDays(TODAY, 2) });
    expect(() => h.checkIn(later.hotel, later.stayId, id)).toThrow(/starts on/);
    const turnover = book(hotel, { room: "102" });
    expect(() => h.checkIn(turnover.hotel, turnover.stayId, id)).toThrow(/has not left/);
  });
  it("does not let a room with a guest or a due guest go out of use", () => {
    expect(() => h.setRoomCondition(fresh(), "104", "repair")).toThrow(/staying/);
    expect(() => h.setRoomCondition(fresh(), "101", "repair")).toThrow(/due/);
  });
});

describe("day report", () => {
  it("is the sum of its parts", () => {
    const hotel = fresh();
    const r = h.dayReport(hotel);
    expect(r.occupied).toBe(8);
    expect(r.sellable).toBe(19);
    expect(r.arrivalsPending).toHaveLength(3);
    expect(r.leavingPending).toHaveLength(3);
    expect(r.receivedTotal).toBe(r.received.Cash + r.received.UPI + r.received.Card);
    expect(r.cashExpected).toBe(hotel.openingCash + r.received.Cash);
  });
});

describe("spreadsheet download", () => {
  it("keeps quotes and commas, and never starts a formula", () => {
    expect(toCsv([['A "B", C', "=1+1", "+91 90000"]])).toBe('\uFEFF"A ""B"", C","\'=1+1","\'+91 90000"\r\n');
  });
});
