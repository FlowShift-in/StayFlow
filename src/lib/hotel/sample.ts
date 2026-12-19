import { addDays, type IsoDate } from "./dates";
import { billFor } from "./bill";
import { rupees } from "./money";
import type { Charge, Hotel, IdType, Payment, PaymentMethod, Room, Stay } from "./types";

/** An invented hotel for the public demo. No real hotel, guest or phone number. */
export function sampleHotel(today: IsoDate): Hotel {
  const roomTypes = [
    { id: "standard", name: "Standard", rate: rupees(1200) },
    { id: "deluxe", name: "Deluxe AC", rate: rupees(1800) },
    { id: "family", name: "Family", rate: rupees(2600) },
    { id: "suite", name: "Suite", rate: rupees(8200) },
  ];

  const room = (
    number: string,
    typeId: string,
    condition: Room["condition"] = "ready",
  ): Room => ({ number, floor: Number(number[0]), typeId, condition });

  const rooms = [
    room("101", "standard"),
    room("102", "standard"),
    room("103", "standard", "cleaning"),
    room("104", "standard"),
    room("105", "standard"),
    room("106", "family"),
    room("107", "family"),
    room("201", "deluxe"),
    room("202", "deluxe"),
    room("203", "deluxe", "repair"),
    room("204", "deluxe"),
    room("205", "deluxe"),
    room("206", "deluxe", "cleaning"),
    room("207", "family"),
    room("301", "deluxe"),
    room("302", "deluxe"),
    room("303", "deluxe"),
    room("304", "deluxe"),
    room("305", "family"),
    room("306", "suite"),
  ];

  let serial = 0;
  const charge = (kind: Charge["kind"], amount: number, day = -1): Charge => ({
    id: `c${++serial}`,
    date: addDays(today, day),
    kind,
    amount: rupees(amount),
  });
  const pay = (method: PaymentMethod, amount: number, day = 0): Payment => ({
    id: `p${++serial}`,
    date: addDays(today, day),
    method,
    amount: rupees(amount),
  });

  type Draft = {
    room: string;
    name: string;
    comingFrom: string;
    source: string;
    from: number;
    to: number;
    status: Stay["status"];
    id?: [IdType, string];
    charges?: Charge[];
    payments?: Payment[];
  };

  const drafts: Draft[] = [
    { room: "102", name: "Meena Joshi", comingFrom: "Indore", source: "Phone", from: -2, to: 0, status: "in-house", id: ["Aadhaar", "4417"], charges: [charge("Food and tea", 340)], payments: [pay("UPI", 1000, -2)] },
    { room: "104", name: "Arvind Nair", comingFrom: "Kochi", source: "Walk-in", from: -1, to: 2, status: "in-house", id: ["Driving licence", "7720"], payments: [pay("Cash", 1500, -1)] },
    { room: "106", name: "Farhan Qureshi", comingFrom: "Bhopal", source: "Booking.com", from: -1, to: 1, status: "in-house", id: ["Voter ID", "31K8"], charges: [charge("Extra bed", 400), charge("Food and tea", 620)], payments: [pay("Card", 2600, -1)] },
    { room: "201", name: "Sunita Rathore", comingFrom: "Jodhpur", source: "Phone", from: -3, to: 0, status: "in-house", id: ["Aadhaar", "9052"], charges: [charge("Food and tea", 480, -2)], payments: [pay("UPI", 3000, -3), pay("Cash", 1000)] },
    { room: "204", name: "Daniel Weber", comingFrom: "Hamburg, Germany", source: "Booking.com", from: -1, to: 3, status: "in-house", id: ["Passport", "X41L"], payments: [pay("Card", 3600, -1)] },
    { room: "207", name: "Kavita Deshmukh", comingFrom: "Nagpur", source: "Walk-in", from: -1, to: 1, status: "in-house", id: ["Aadhaar", "2286"], charges: [charge("Food and tea", 910, 0)], payments: [pay("UPI", 2600)] },
    { room: "302", name: "Imran Sheikh", comingFrom: "Surat", source: "Phone", from: -2, to: 1, status: "in-house", id: ["Driving licence", "5563"], payments: [pay("Cash", 2000)] },
    { room: "306", name: "Anjali Mehta", comingFrom: "Mumbai", source: "Phone", from: -1, to: 0, status: "in-house", id: ["Passport", "T90P"], charges: [charge("Food and tea", 1250)], payments: [pay("UPI", 5000, -1)] },
    { room: "101", name: "Rakesh Gupta", comingFrom: "Kanpur", source: "Phone", from: 0, to: 2, status: "booked", payments: [pay("UPI", 500, -4)] },
    { room: "205", name: "Pooja Iyer", comingFrom: "Chennai", source: "Booking.com", from: 0, to: 1, status: "booked" },
    { room: "305", name: "Harpreet Singh", comingFrom: "Amritsar", source: "Travel agent", from: 0, to: 3, status: "booked", payments: [pay("UPI", 2000, -6)] },
    { room: "301", name: "Vikram Solanki", comingFrom: "Ahmedabad", source: "Phone", from: 1, to: 3, status: "booked" },
    { room: "107", name: "Nisha Agarwal", comingFrom: "Agra", source: "Travel agent", from: 4, to: 6, status: "booked", payments: [pay("UPI", 1500, -1)] },
    { room: "303", name: "Joseph D’Souza", comingFrom: "Panaji", source: "Phone", from: -2, to: 0, status: "checked-out", id: ["Voter ID", "66GH"] },
  ];

  const rateOf = (number: string) => {
    const typeId = rooms.find((r) => r.number === number)!.typeId;
    return roomTypes.find((t) => t.id === typeId)!.rate;
  };

  const stays: Stay[] = drafts.map((d, i) => ({
    id: `S${i + 1}`,
    room: d.room,
    guest: {
      name: d.name,
      phone: `00000000${String(i + 11)}`,
      comingFrom: d.comingFrom,
      id: d.id ? { type: d.id[0], last4: d.id[1] } : null,
    },
    source: d.source,
    from: addDays(today, d.from),
    to: addDays(today, d.to),
    rate: rateOf(d.room),
    status: d.status,
    charges: d.charges ?? [],
    payments: d.payments ?? [],
    billNumber: null,
  }));

  // The guest who already left paid the bill in full, whatever it comes to.
  const left = stays.find((s) => s.status === "checked-out")!;
  left.payments = [{ id: "p0", date: today, method: "Cash", amount: billFor(left, today).total }];
  left.billNumber = "SF-0141";

  return {
    name: "Hotel Chandni",
    place: "Udaipur",
    today,
    roomTypes,
    rooms,
    stays,
    openingCash: rupees(2000),
    nextId: 100,
    nextBill: 142,
    log: [],
  };
}
