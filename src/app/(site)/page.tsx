import Link from "next/link";
import { HotelTour, type Chapter } from "@/components/site/hotel-tour";
import { featureGroups, questions } from "@/content/copy";
import { inr, site } from "@/content/site";
import { tourPictures } from "@/content/tour-pictures";

const steps: { id: string; title: string; text: string }[] = [
  { id: "rooms", title: "See every room", text: "Green is free. Blue has a guest. Yellow needs cleaning." },
  { id: "booking", title: "Take a booking", text: "Pick the dates and only free rooms are shown. No room is ever given twice." },
  { id: "check-in", title: "Give the key", text: "Type the last 4 characters of the guest’s ID and they are checked in." },
  { id: "bill", title: "The bill is ready", text: "Room, food and GST are already added up. Take cash, UPI or card and print it." },
  { id: "cleaning", title: "Clean and ready again", text: "After check-out the room turns yellow. One tap when it is clean, and it is green again." },
  { id: "cash", title: "Count the day’s money", text: "See what came in by cash, UPI and card, and how much should be in the drawer." },
];

const chapters: Chapter[] = [
  {
    id: "start",
    picture: tourPictures[0],
    children: (
      <>
        <h1 className="title text-title">Your whole hotel on one screen</h1>
        <p className="mt-5 max-w-[30ch] text-lead">Simple hotel software for India. Pay once and use it for life.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/demo" className="btn btn-green">
            Try the demo
          </Link>
          <Link href="/#features" className="link flex min-h-11 items-center font-medium">
            See all features
          </Link>
        </div>
      </>
    ),
  },
  ...steps.map((step, i) => ({
    id: step.id,
    picture: tourPictures[i + 1],
    children: (
      <>
        <h2 className="title text-head">{step.title}</h2>
        <p className="mt-4 max-w-[32ch] text-lead">{step.text}</p>
      </>
    ),
  })),
  {
    id: "phone",
    picture: tourPictures[7],
    children: (
      <>
        <h2 className="title text-head">Now it is in your hand</h2>
        <p className="mt-4 max-w-[32ch] text-lead">Open it in the browser on any phone, tablet or computer.</p>
        <Link href="/demo" className="btn btn-green mt-7">
          Try the demo
        </Link>
      </>
    ),
  },
];

const included = [
  "One hotel, any number of rooms and staff",
  "All version 1 features",
  "Hosting and bug fixes for as long as StayFlow runs",
  "Support and new features for the first year",
];

export default function Home() {
  return (
    <>
      <HotelTour chapters={chapters} />

      <section id="features" className="wrap pb-28 pt-24 lg:pb-36 lg:pt-32">
        <h2 data-reveal className="title text-head">Everything it does</h2>
        <p data-reveal className="mt-4 max-w-[46ch] text-lead">
          You can try all of these in the demo right now.
        </p>
        <div className="mt-14 grid gap-x-10 gap-y-16 sm:grid-cols-2 xl:grid-cols-4">
          {featureGroups.map((group, i) => (
            <div key={group.name} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <h3 className="text-2xl font-bold tracking-tight text-green">{group.name}</h3>
              <FeatureList items={group.now} className="space-y-4" />
            </div>
          ))}
        </div>
        <div data-reveal className="mt-16 rounded-3xl bg-white px-6 py-10 sm:px-10">
          <h3 className="text-2xl font-bold tracking-tight">Coming at launch</h3>
          <p className="mt-1 text-soft">We are still building these.</p>
          <FeatureList items={featureGroups.flatMap((group) => group.launch)} className="grid gap-x-10 gap-y-6 sm:grid-cols-2 xl:grid-cols-4" />
        </div>
      </section>

      <section className="wrap">
        <div data-reveal className="grid items-center gap-12 rounded-3xl bg-green px-6 py-14 text-white sm:px-12 lg:grid-cols-2 lg:px-20 lg:py-24">
          <div>
            <h2 className="title text-head">Pay once</h2>
            <p className="title mt-6 text-[clamp(4rem,10vw,8.5rem)] leading-none tabular-nums">{inr(site.lifetimePrice)}</p>
            <p className="mt-5 max-w-[36ch] text-lead">No monthly fee. This is the planned price, and taxes will be confirmed before sales open.</p>
          </div>
          <div>
            <ul className="space-y-5 text-lead">
              {included.map((line) => (
                <li key={line} className="flex gap-4">
                  <Tick />
                  {line}
                </li>
              ))}
            </ul>
            <Link href="/pricing" className="btn btn-white mt-10">
              See the full price
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-10 pb-28 pt-28 lg:grid-cols-[2fr_3fr] lg:pb-36 lg:pt-36">
        <h2 data-reveal className="title text-head">Questions owners ask</h2>
        <div data-reveal className="space-y-3">
          {questions.map((item) => (
            <details key={item.q} className="rounded-2xl bg-white">
              <summary className="flex min-h-16 items-center justify-between gap-6 px-6 py-4 text-lg font-semibold">
                {item.q}
                <svg viewBox="0 0 20 20" className="turn size-5 shrink-0 text-green" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M10 2v16M2 10h16" />
                </svg>
              </summary>
              <p className="max-w-[60ch] px-6 pb-6">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="wrap">
        <div data-reveal className="flex flex-wrap items-center justify-between gap-8 rounded-3xl bg-white px-6 py-12 sm:px-12 lg:px-20 lg:py-16">
          <div>
            <h2 className="title text-head">Be one of the first hotels</h2>
            <p className="mt-4 max-w-[44ch] text-lead">Tell us about your hotel. There is nothing to pay now.</p>
          </div>
          <Link href="/contact" className="btn btn-green">
            Write to us
          </Link>
        </div>
      </section>
    </>
  );
}

function FeatureList({ items, className }: { items: { name: string; detail: string }[]; className: string }) {
  return (
    <ul className={`mt-5 ${className}`}>
      {items.map((item) => (
        <li key={item.name}>
          <p className="text-lg font-semibold leading-snug">{item.name}</p>
          <p className="text-soft">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" className="mt-1 size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.75" aria-hidden="true">
      <path d="m4 12.5 5.5 5.5L20 6.5" />
    </svg>
  );
}
