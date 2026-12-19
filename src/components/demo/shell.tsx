"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { Mark } from "@/components/mark";
import { formatDate } from "@/lib/hotel/dates";
import type { Hotel } from "@/lib/hotel/types";
import { BookingForm } from "./booking-form";
import { RoomDrawer } from "./room-drawer";
import { startAgain, useStoredHotel } from "./store";
import { Button, Drawer } from "./ui";

type Panel = { kind: "room"; room: string } | { kind: "booking"; room?: string };
type Desk = { hotel: Hotel; open: (panel: Panel) => void };

const DeskContext = createContext<Desk | null>(null);

export function useDesk(): Desk {
  const desk = useContext(DeskContext);
  if (!desk) throw new Error("useDesk must be used inside the demo");
  return desk;
}

const links = [
  { href: "/demo", label: "Rooms" },
  { href: "/demo/bookings", label: "Bookings" },
  { href: "/demo/register", label: "Register" },
  { href: "/demo/day", label: "Day report" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const hotel = useStoredHotel();
  const pathname = usePathname();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [asking, setAsking] = useState(false);

  return (
    <div className="app min-h-dvh bg-frame font-sans text-sm text-text lg:grid lg:grid-cols-[13.5rem_1fr]">
      <div className="flex flex-col px-4 pt-3 lg:sticky lg:top-0 lg:h-dvh lg:px-3 lg:py-4">
        <div className="flex items-center justify-between gap-3 lg:block">
          <Link href="/" className="flex min-h-11 items-center gap-2 text-base font-semibold lg:px-2">
            <Mark className="h-6 text-green" />
            StayFlow
          </Link>
          <p className="text-right lg:mt-4 lg:px-2 lg:text-left">
            <span className="block font-medium">{hotel?.name ?? "Hotel Chandni"}</span>
            <span className="text-quiet">{hotel ? `${hotel.place}, ${formatDate(hotel.today)}` : "Udaipur"}</span>
          </p>
        </div>
        <nav aria-label="Demo hotel" className="mt-2 flex justify-between lg:mt-6 lg:block lg:space-y-0.5">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center border-b-2 px-1.5 lg:min-h-9 lg:rounded-md lg:border-0 lg:px-2 ${
                  active ? "border-green font-semibold lg:bg-line" : "border-transparent text-quiet hover:text-text"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden space-y-3 px-2 lg:block">
          <p className="text-quiet">Sample hotel. Everything stays in this browser and starts fresh each day.</p>
          <Button className="w-full" onClick={() => setAsking(true)}>
            Start again
          </Button>
        </div>
      </div>

      <main className="bg-sheet p-4 pb-16 sm:p-6 lg:my-2 lg:mr-2 lg:rounded-2xl lg:border lg:border-line">
        {hotel ? (
          <DeskContext.Provider value={{ hotel, open: setPanel }}>
            {children}
            {panel?.kind === "room" && (
              <RoomDrawer key={panel.room} hotel={hotel} number={panel.room} onClose={() => setPanel(null)} onBook={(room) => setPanel({ kind: "booking", room })} />
            )}
            {panel?.kind === "booking" && (
              <Drawer title="New booking" onClose={() => setPanel(null)}>
                <BookingForm hotel={hotel} room={panel.room} onBooked={(room) => setPanel({ kind: "room", room })} onClose={() => setPanel(null)} />
              </Drawer>
            )}
          </DeskContext.Provider>
        ) : (
          <p role="status">Opening the demo hotel…</p>
        )}
      </main>

      <div className="flex items-center justify-between gap-4 px-4 py-5 lg:hidden">
        <p className="text-quiet">Sample hotel, kept only in this browser.</p>
        <Button className="shrink-0" onClick={() => setAsking(true)}>
          Start again
        </Button>
      </div>

      {asking && (
        <Drawer title="Start again?" onClose={() => setAsking(false)}>
          <p className="text-base">The demo hotel goes back to how it was this morning. Your bookings and bills here are removed.</p>
          <div className="mt-6 flex gap-2">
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
