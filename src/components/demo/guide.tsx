"use client";

import { useSyncExternalStore } from "react";
import { boardStatus, dayReport } from "@/lib/hotel/hotel";
import type { Hotel } from "@/lib/hotel/types";
import { useDesk } from "./shell";
import { Button } from "./ui";

/* Four small jobs that teach the whole front desk. Each is ticked by really doing it. */

type Job = {
  name: string;
  help: string;
  tip: string;
  done: (hotel: Hotel) => boolean;
  /** The room to open for practice, if there is one left. */
  room: (hotel: Hotel) => string | undefined;
};

const wrote = (hotel: Hotel, start: string, end = "") =>
  hotel.log.some((entry) => entry.text.startsWith(start) && entry.text.endsWith(end));
const guestToServe = (hotel: Hotel) =>
  (dayReport(hotel).leavingPending[0] ?? hotel.stays.find((s) => s.status === "in-house"))?.room;

const jobs: Job[] = [
  {
    name: "Check in a guest",
    help: "A guest is at the desk. Give them their room.",
    tip: "Type any 4 letters or numbers as the ID, then press Check in.",
    done: (h) => wrote(h, "Checked in"),
    room: (h) => h.rooms.find((r) => boardStatus(h, r) === "arriving")?.number,
  },
  {
    name: "Add tea to the bill",
    help: "A guest orders tea. Put it on their bill.",
    tip: "Press Add to bill, type 40 and press Add.",
    done: (h) => wrote(h, "Added"),
    room: guestToServe,
  },
  {
    name: "Check out a guest",
    help: "The guest is leaving. Take the money and close the bill.",
    tip: "Press how the guest pays. That closes the bill too.",
    done: (h) => wrote(h, "Checked out"),
    room: guestToServe,
  },
  {
    name: "Mark the room clean",
    help: "The room is clean. Make it ready for the next guest.",
    tip: "Press Mark clean and the room is free again.",
    done: (h) => wrote(h, "Marked room", " ready"),
    room: (h) => h.rooms.find((r) => r.condition === "cleaning")?.number,
  },
];

/* Whether the guide is hidden, remembered in this browser. */

const KEY = "stayflow-guide-hidden";
const listeners = new Set<() => void>();
let hidden: boolean | null = null;

function readHidden() {
  if (hidden === null) {
    try {
      hidden = localStorage.getItem(KEY) === "yes";
    } catch {
      hidden = false;
    }
  }
  return hidden;
}

function setHidden(next: boolean) {
  hidden = next;
  try {
    localStorage.setItem(KEY, next ? "yes" : "no");
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function Guide() {
  const { hotel, open } = useDesk();
  const isHidden = useSyncExternalStore(subscribe, readHidden, () => false);
  const done = jobs.map((job) => job.done(hotel));
  const next = done.indexOf(false);
  const job = next < 0 ? null : jobs[next];
  const room = job?.room(hotel);

  if (isHidden) {
    return (
      <Button kind="quiet" className="-ml-4 mt-2" onClick={() => setHidden(false)}>
        Show me how it works
      </Button>
    );
  }

  return (
    <section aria-label="Learn StayFlow" className="mt-6 rounded-2xl bg-green p-5 text-white sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight">{job ? job.name : "You know StayFlow now"}</h2>
          <p className="mt-1">{job ? job.help : "Check in, add to the bill, check out, clean. That is the whole day."}</p>
        </div>
        <div className="flex gap-2">
          {job && room && (
            <button type="button" className="btn btn-white min-h-11 rounded-xl px-5" onClick={() => open({ kind: "room", room, tip: job.tip })}>
              Show me
            </button>
          )}
          <button type="button" className="btn min-h-11 rounded-xl px-4 hover:bg-green-deep" onClick={() => setHidden(true)}>
            {job ? "Hide" : "Close"}
          </button>
        </div>
      </div>
      <ol className="mt-5 grid grid-cols-4 gap-2" aria-label={`${done.filter(Boolean).length} of ${jobs.length} done`}>
        {jobs.map((j, i) => (
          <li key={j.name}>
            <span className={`block h-1.5 rounded-full ${done[i] ? "bg-white" : "bg-green-deep"}`} />
            <span className={`mt-2 block text-sm max-md:sr-only ${i === next ? "font-bold" : ""}`}>
              {j.name}
              {done[i] && <span className="sr-only">, done</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
