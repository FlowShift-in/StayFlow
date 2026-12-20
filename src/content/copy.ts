import { inr, site } from "./site";

export type FeatureGroup = {
  name: string;
  /** Works in the demo today. */
  now: { name: string; detail: string }[];
  /** Promised for version 1 and not built yet. */
  launch: { name: string; detail: string }[];
};

export const featureGroups: FeatureGroup[] = [
  {
    name: "Rooms and guests",
    now: [
      { name: "Room board", detail: "Every room on one screen, by colour." },
      { name: "Bookings", detail: "Only free rooms are offered." },
      { name: "Check-in and check-out", detail: "A few taps for each guest." },
      { name: "Guest list", detail: "Who stayed and when, ready for Excel." },
    ],
    launch: [
      { name: "Foreign guest details", detail: "What Form C asks for." },
      { name: "Group bookings", detail: "Many rooms on one bill." },
    ],
  },
  {
    name: "Bills and payments",
    now: [
      { name: "GST bill", detail: "The room rate sets 5% or 18%." },
      { name: "Food and extras", detail: "Added to the room’s bill." },
      { name: "Advance and refunds", detail: "Cash, UPI or card." },
      { name: "Print the bill", detail: "On any ordinary printer." },
    ],
    launch: [{ name: "Company bills", detail: "With the company’s GSTIN." }],
  },
  {
    name: "For the owner",
    now: [
      { name: "Today’s money", detail: "What came in and what is due." },
      { name: "Cash count", detail: "Shows if the drawer is short." },
      { name: "List of changes", detail: "Every action with its time." },
    ],
    launch: [
      { name: "Discount approval", detail: "Say yes or no from your phone." },
      { name: "Files for your CA", detail: "Bills and GST for any dates." },
    ],
  },
  {
    name: "For the staff",
    now: [
      { name: "Today’s work", detail: "Who comes, who leaves, what to clean." },
      { name: "Cleaning", detail: "One tap when a room is ready." },
      { name: "Phone or computer", detail: "The same screens on both." },
    ],
    launch: [
      { name: "Works without internet", detail: "Sends everything later." },
      { name: "Separate logins", detail: "Each person sees their work." },
      { name: "Hindi and English", detail: "Each person picks one." },
    ],
  },
];

export const questions: { q: string; a: string }[] = [
  { q: "Can I buy it today?", a: "Not yet. The demo is open and we are building the full version now. Write to us and we will tell you when sales open." },
  { q: "What does “pay once” cover?", a: `${inr(site.lifetimePrice)} covers one property. Version 1 features, hosting and bug fixes stay included for as long as StayFlow runs. Support and new features are included for the first year.` },
  { q: "Will I have to pay later?", a: `Only if you choose to. After the first year, support and new features are ${inr(site.supportPerYear)} a year. If you skip it, the software you bought keeps working.` },
  { q: "What if StayFlow closes one day?", a: "You would be told in advance and given time to download your bookings, bills and guest list in files that open in Excel." },
  { q: "Does it work without internet?", a: "The full version will let reception check guests in and out and print bills without internet. This part is not in the demo yet." },
  { q: "Does it connect to Booking.com or MakeMyTrip?", a: "Not in version 1. You can note where each booking came from. A live connection costs money every month, so it will be a separate choice." },
  { q: "Is my guests’ ID safe?", a: "Only the last 4 characters of an ID are kept. We do not ask for a photo of an Aadhaar card." },
];
