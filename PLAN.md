# StayFlow plan

Hotel management for Indian hotels, lodges and guest houses with 5–40 rooms.
Pay once, works when the internet is down, zero commission on direct bookings.

Status: draft, 19 December 2026. Items marked **(decide)** are still open.

## 1. What we are building

One Next.js project with three parts:

| Part | Address | Who uses it |
|---|---|---|
| Public website | `/` | Hotel owners deciding whether to buy |
| Live demo | `/demo` | Owners trying it with a sample hotel, no login |
| Hotel app | `/app` | Owner, manager, reception, housekeeping |

Order: website and demo first, then the real hotel app. The demo uses the same
screens as the real app, so that work is not thrown away.

## 2. Public website

| Page | What it has |
|---|---|
| Home | Promise, live room board, main features, price, questions, WhatsApp button |
| Features | Front desk, owner, housekeeping, billing |
| Pricing | Lifetime price, exactly what it covers, optional add-ons |
| Demo | Sample hotel with 20 rooms; resets on its own |
| Contact | Enquiry form and WhatsApp link |
| Terms, Privacy, Refund | Includes a written definition of "lifetime" |

English first, then Hindi. No invented reviews, customer counts or logos.
"Buy" stays an enquiry form until the hotel app is ready to use.

## 3. Hotel app, version 1

**Front desk**
- Room board: free, occupied, arriving, leaving, cleaning, under repair
- Walk-in, advance and group bookings; extend stay, change room, no-show, cancel
- Check-in with guest details and ID; guest register; Form C details
- Check-out with final bill

**Billing**
- Room rent, extra bed, food and other charges on one bill
- GST worked out from the room rate (today: 5% up to ₹7,500 a night, 18% above)
- Advance, part payment, refund; cash, UPI, card; company GSTIN
- Print, PDF, and a WhatsApp link that staff send in one tap

**Owner control**
- Cash drawer for each shift, showing short or extra cash
- Day lock, discount approval, and a log of every change or deletion
- Nightly report: occupancy, money received, dues, things to check
- GST and booking reports in Excel; download all data

**Staff**
- Roles: owner, manager, reception, housekeeping
- Housekeeping marks rooms ready from a phone

**Offline**
- The reception device can check in, check out, take bookings and print bills
- Other devices can view the last saved data, and update when internet returns

**Not in version 1:** booking website, restaurant, room QR, automatic WhatsApp,
MakeMyTrip/Booking.com sync, salary, stock, multiple properties.

## 4. Tech stack

Next.js covers the screens and the server code. It does not store data, so we
also need a database, file storage and a payment company.

| Need | Choice | Why |
|---|---|---|
| Website, app and server | Next.js 16, React, TypeScript | One codebase for everything |
| Design | Tailwind CSS, shadcn/ui | Fast to build, easy to make our own |
| Database, login, ID photos | Supabase (PostgreSQL), Mumbai region | Three needs in one service; standard PostgreSQL, so we can move later |
| Database code | Drizzle ORM | Typed queries and tracked database changes |
| Offline data | Dexie (browser database) and Serwist (service worker) | Next.js docs suggest Serwist for full offline caching |
| Payments | Razorpay | UPI, cards, netbanking |
| Form checks | Zod | Same rules in the browser and on the server |
| Tests | Vitest, Playwright | Money rules, and full check-in to check-out |
| Hosting | Vercel | Simplest for Next.js |

**Fixed cost once live:** Vercel Pro $20 + Supabase Pro $25 = about $45 a month,
plus domain, usage above the limits, and payment fees. Both have free plans for
development, but Vercel's is non-commercial only, and Supabase's pauses after a
week without use and has no automatic backups.

## 5. Rules that must never break

1. **No double booking.** The database itself refuses two stays in one room on
   the same night, not just the screen.
2. **Hotels never see each other's data.** Every record belongs to one hotel and
   the database enforces it.
3. **Money is exact.** Stored in paise as whole numbers, never decimals.
4. **Bills are never silently edited.** Corrections are new entries with a name and time.
5. **Offline work is never lost or added twice.** Each action gets a unique ID,
   is saved on the device first, then sent.
6. **One reception device takes bookings offline,** with its own bill number
   series, so two offline devices cannot sell the same room.
7. **ID privacy.** Aadhaar: last 4 digits only, no card photo. Other ID photos go in
   private storage with a delete date. Check local police rules before launch.
8. **GST rates are settings with start dates,** so old bills stay correct when rates change.

## 6. Main data

`hotels` · `members` (role) · `room_types` · `rooms` · `rates` · `guests` ·
`bookings` · `stays` (room + dates) · `charges` · `payments` · `invoices` ·
`cash_shifts` · `housekeeping_tasks` · `approvals` · `audit_log` · `licences`

## 7. Build order

| Step | Work | Done when |
|---|---|---|
| 1 | Project setup, colours, type, shared components | Runs locally, tests run |
| 2 | Public website | All pages work on phone and computer |
| 3 | Live demo: room board, booking, check-in, bill | An owner can finish a full stay without help |
| 4 | **Show 5–10 hotel owners** | Price and must-have features confirmed |
| 5 | Login, hotels, roles, rooms, rates | Two test hotels cannot see each other |
| 6 | Bookings, check-in, check-out | Double booking is impossible, proven by tests |
| 7 | Billing, GST, payments, cash drawer | Sample bills checked by a CA |
| 8 | Housekeeping, reports, approvals, day lock | Nightly report matches the cash drawer |
| 9 | Offline mode and install | A full day offline syncs with nothing lost |
| 10 | Razorpay, licences, backups, security check | Test purchase opens a working account |
| 11 | Trial in 2–3 real hotels, then launch | Runs beside their register without differences |

## 8. Open decisions

- **(decide)** Product name and domain. "StayFlow" is the folder name; check the
  trademark and domain before using it.
- **(decide)** Lifetime price. Suggested ₹19,999 for one property; say clearly
  whether GST is included.
- **(decide)** What lifetime covers. Suggested: version 1 features, hosting and
  bug fixes, with one year of support and new features included.
- **(decide)** WhatsApp number and email for enquiries.
