"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { Mark } from "@/components/mark";
import type { Hotel } from "@/lib/hotel/types";
import { BookingForm } from "./booking-form";
import { RoomDrawer } from "./room-drawer";
import { startAgain, useStoredHotel } from "./store";
import { Button, Drawer } from "./ui";

/** `tip` is a line from the guide that says what to press. */
type Panel = { kind: "room"; room: string; tip?: string } | { kind: "booking"; room?: string };
type Desk = { hotel: Hotel; open: (panel: Panel) => void };

const DeskContext = createContext<Desk | null>(null);

export function useDesk(): Desk {
  const desk = useContext(DeskContext);
  if (!desk) throw new Error("useDesk must be used inside the demo");
  return desk;
}

const links = [
  { href: "/demo", label: "Today", icon: "M4 10.5 12 4l8 6.5V20h-5v-5H9v5H4z" },
  { href: "/demo/bookings", label: "Bookings", icon: "M4 6h16v14H4zM4 11h16M8 3v5M16 3v5" },
  { href: "/demo/register", label: "Guests", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20.5c.8-3.4 3.8-5 8-5s7.2 1.6 8 5" },
  { href: "/demo/day", label: "Money", icon: "M7 4h10M7 9h10M7 4h3.5a5 5 0 0 1 0 10H7l7 6.5" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const hotel = useStoredHotel();
  const pathname = usePathname();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [asking, setAsking] = useState(false);

  return (
    <div className="min-h-dvh text-base lg:grid lg:grid-cols-[15rem_1fr]">
      <div className="flex flex-col px-4 pt-3 lg:sticky lg:top-0 lg:h-dvh lg:py-6">
        <div className="flex items-center justify-between gap-3 lg:block">
          <Link href="/" className="flex min-h-11 items-center gap-2 text-xl font-bold tracking-tight lg:px-3">
            <Mark className="h-6 text-green" />
            StayFlow
          </Link>
          <p className="text-right font-medium leading-tight lg:mt-3 lg:px-3 lg:text-left">
            {hotel?.name ?? "Hotel Chandni"}
            <span className="block text-sm font-normal text-soft">Sample hotel</span>
          </p>
        </div>
        <nav
          aria-label="Demo hotel"
          className="z-10 flex bg-white max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:border-t max-lg:border-line max-lg:pb-[env(safe-area-inset-bottom)] lg:mt-8 lg:block lg:space-y-1 lg:bg-transparent"
        >
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-sm lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-base ${
                  active ? "font-bold text-green lg:bg-white" : "font-medium text-soft hover:text-ink"
                }`}
              >
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                  <path d={link.icon} />
                </svg>
                {link.label}
              </Link>
            );
          })}
        </nav>
        <Button kind="quiet" className="mt-auto !hidden self-start lg:!inline-flex" onClick={() => setAsking(true)}>
          Start again
        </Button>
      </div>

      <main className="min-w-0 px-4 pb-28 pt-6 lg:py-8 lg:pl-4 lg:pr-10">
        {hotel ? (
          <DeskContext.Provider value={{ hotel, open: setPanel }}>
            {children}
            {panel?.kind === "room" && (
              <RoomDrawer
                key={panel.room}
                hotel={hotel}
                number={panel.room}
                tip={panel.tip}
                onClose={() => setPanel(null)}
                onBook={(room) => setPanel({ kind: "booking", room })}
              />
            )}
            {panel?.kind === "booking" && (
              <Drawer title="New booking" onClose={() => setPanel(null)}>
                <BookingForm hotel={hotel} room={panel.room} onBooked={(room) => setPanel({ kind: "room", room })} onClose={() => setPanel(null)} />
              </Drawer>
            )}
            <Button kind="quiet" className="mt-8 lg:!hidden" onClick={() => setAsking(true)}>
              Start again
            </Button>
          </DeskContext.Provider>
        ) : (
          <p role="status">Opening the sample hotel…</p>
        )}
      </main>

      {asking && (
        <Drawer title="Start again?" onClose={() => setAsking(false)}>
          <p>The sample hotel goes back to how it was this morning. What you did here is removed.</p>
          <div className="mt-6 flex gap-3">
            <Button
              kind="main"
              onClick={() => {
                startAgain();
                setPanel(null);
                setAsking(false);
              }}
            >
              Start again
            </Button>
            <Button onClick={() => setAsking(false)}>Keep my work</Button>
          </div>
        </Drawer>
      )}
    </div>
  );
}
