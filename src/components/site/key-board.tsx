"use client";

import { useState } from "react";
import { formatRupees, rupees } from "@/lib/hotel/money";

const ROOMS = [
  { number: "301", rate: 1800, guest: "V. Solanki" },
  { number: "302", rate: 1800, guest: "I. Sheikh" },
  { number: "303", rate: 1800, guest: "J. D’Souza" },
  { number: "304", rate: 2600, guest: "H. Singh" },
  { number: "201", rate: 1800, guest: "S. Rathore" },
  { number: "202", rate: 1800, guest: "P. Iyer" },
  { number: "203", rate: 1800, guest: "A. Nair" },
  { number: "204", rate: 2600, guest: "K. Deshmukh" },
  { number: "101", rate: 1200, guest: "R. Gupta" },
  { number: "102", rate: 1200, guest: "M. Joshi" },
  { number: "103", rate: 1200, guest: "N. Agarwal" },
  { number: "104", rate: 1200, guest: "F. Qureshi" },
];

/** The board of keys behind every lodge's front desk. A missing key is a guest. */
export function KeyBoard() {
  const [given, setGiven] = useState<string[]>(["302", "201", "102"]);
  const tonight = ROOMS.filter((r) => given.includes(r.number)).reduce((sum, r) => sum + r.rate, 0);

  const toggle = (number: string) =>
    setGiven((now) => (now.includes(number) ? now.filter((n) => n !== number) : [...now, number]));

  return (
    <section aria-labelledby="board-title" className="flex h-full flex-col bg-raised p-5 sm:p-8">
      <h2 id="board-title" className="display text-lead">
        Tap a key to give out the room
      </h2>
      <div className="my-6 grid min-h-0 flex-1 auto-rows-fr grid-cols-4 gap-x-2 gap-y-4 sm:gap-x-4">
        {ROOMS.map((room) => {
          const out = given.includes(room.number);
          return (
            <button
              key={room.number}
              type="button"
              aria-pressed={out}
              aria-label={out ? `Room ${room.number}, ${room.guest} is staying. Take the key back` : `Room ${room.number} is free. Give the key`}
              onClick={() => toggle(room.number)}
              className="hook relative min-h-36 overflow-hidden bg-ground lg:min-h-0 transition-colors hover:bg-ink"
            >
              <svg viewBox="0 0 80 124" className="absolute inset-x-0 inset-y-2 h-[calc(100%-1rem)] w-full" aria-hidden="true">
                <circle cx="40" cy="9" r="5" fill="#a3aaa2" />
                <g className="key">
                  <circle cx="40" cy="20" r="11" fill="none" stroke="#a3aaa2" strokeWidth="2.5" />
                  <path d="M28 28 18 84h6l1-7h7l1-7h-6l5-40Z" fill="#a3aaa2" />
                  <path d="M38 30h29a4 4 0 0 1 4 4v59a17.5 17.5 0 0 1-35 0V34a4 4 0 0 1 2-4Z" fill="#e3e2da" />
                  <circle cx="53.5" cy="39" r="3" fill="#161c1a" />
                  <text x="53.5" y="80" textAnchor="middle" fontSize="16" fontWeight="600" fill="#161c1a">
                    {room.number}
                  </text>
                </g>
              </svg>
              <span className="taken absolute inset-x-1 top-1/2 text-center text-small leading-tight" aria-hidden="true">
                <span className="block text-lead font-medium">{room.number}</span>
                {room.guest}
              </span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="flex flex-wrap justify-between gap-x-6 text-lead tabular-nums">
        <span>
          {given.length} of {ROOMS.length} rooms given
        </span>
        <span className="text-jade">{formatRupees(rupees(tonight))} tonight</span>
      </p>
    </section>
  );
}
