import { inr, site } from "./site";

export type Feature = { name: string; detail: string; ready: "In the demo" | "At launch" };

export const featureGroups: { name: string; intro: string; items: Feature[] }[] = [
  {
    name: "At the front desk",
    intro: "Everything the person at reception does between the first call and the last goodbye.",
    items: [
      { name: "Room board", detail: "Free, staying, leaving, arriving, cleaning or under repair, floor by floor.", ready: "In the demo" },
      { name: "Bookings", detail: "Only rooms free on those dates are offered, so one room is never sold twice.", ready: "In the demo" },
      { name: "Check-in", detail: "Guest details with the last 4 characters of the ID. Full Aadhaar numbers are never kept.", ready: "In the demo" },
      { name: "Guest register", detail: "Who stayed, from where and until when, ready to download when it is asked for.", ready: "In the demo" },
      { name: "Form C details", detail: "Passport and visa details of foreign guests, collected at check-in.", ready: "At launch" },
      { name: "Group bookings", detail: "Many rooms for one wedding or company, on one bill.", ready: "At launch" },
    ],
  },
  {
    name: "Bills and cash",
    intro: "The money is counted to the paisa and added up by the system, not at the counter.",
    items: [
      { name: "GST bill", detail: "The 5% or 18% room slab is picked from the nightly rate, with CGST and SGST shown.", ready: "In the demo" },
      { name: "Advance and part payment", detail: "Cash, UPI or card, taken at any time. Extra money is refunded exactly.", ready: "In the demo" },
      { name: "Cash drawer", detail: "What should be in the drawer against what was counted, to the rupee.", ready: "In the demo" },
      { name: "Company bills", detail: "The company’s name and GSTIN printed on the bill.", ready: "At launch" },
    ],
  },
  {
    name: "For the owner",
    intro: "See what happened today without sitting at the counter.",
    items: [
      { name: "Day report", detail: "Rooms given, money received, money still due and guests who did not come.", ready: "In the demo" },
      { name: "Record of changes", detail: "Every booking, payment and refund with its time. Nothing is edited quietly.", ready: "In the demo" },
      { name: "Discount approval", detail: "Staff ask for a lower rate, and you say yes or no from your phone.", ready: "At launch" },
      { name: "Excel for your CA", detail: "Bills and GST for any dates, and a full copy of your own data.", ready: "At launch" },
    ],
  },
  {
    name: "For the staff",
    intro: "Each person sees their own work and nothing else.",
    items: [
      { name: "Housekeeping", detail: "A room goes to cleaning at check-out and comes back with one tap.", ready: "In the demo" },
      { name: "Separate logins", detail: "Owner, manager, reception and housekeeping.", ready: "At launch" },
      { name: "Work without internet", detail: "Reception keeps checking guests in and out, and everything is sent when the line returns.", ready: "At launch" },
      { name: "Hindi and English", detail: "Each person picks a language on their own phone.", ready: "At launch" },
    ],
  },
];

export const questions: { q: string; a: string }[] = [
  { q: "Can I buy it today?", a: "Not yet. The demo is open and we are building the full version now. Write to us and we will tell you when sales open." },
  { q: "What does “lifetime” mean?", a: `You pay ${inr(site.lifetimePrice)} once for one property. Version 1 features, hosting and bug fixes stay included for as long as StayFlow runs. Support and new features are included for the first year.` },
  { q: "What if StayFlow closes one day?", a: "You would be told in advance and given time to download your bookings, bills and guest list in files that open in Excel." },
  { q: "Will I have to pay later?", a: `Only if you choose to. After the first year, support and new features are ${inr(site.supportPerYear)} a year. If you skip it, the software you bought keeps working.` },
  { q: "Does it work when the internet goes?", a: "The full version will let the reception computer check guests in and out and print bills without internet. This part is not in the demo yet." },
  { q: "What do I need to run it?", a: "Any computer, tablet or phone with a browser. An ordinary printer is enough for bills." },
  { q: "Does it connect to Booking.com or MakeMyTrip?", a: "Not in version 1. You can note where each booking came from. A live connection costs money every month, so it will be a separate choice." },
  { q: "Is my guests’ ID safe?", a: "Only the last 4 characters of an ID are kept with the stay. We do not ask for a photo of an Aadhaar card." },
  { q: "Which GST rate does it use?", a: "Rooms up to ₹7,500 a night are billed at 5% and above that at 18%. Ask your CA to check your first bills." },
  { q: "I have more than one hotel. What then?", a: "One payment covers one property. Running several from one login comes after version 1." },
];
