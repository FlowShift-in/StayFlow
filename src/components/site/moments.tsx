"use client";

import { useEffect, useRef, useState } from "react";

/** A sideways row with back and forward buttons and a bar that shows how far along it is. */
export function Moments({ title, children }: { title: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState({ from: 0, width: 0.3 });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () =>
      setSeen({ from: el.scrollLeft / el.scrollWidth, width: el.clientWidth / el.scrollWidth });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (direction: 1 | -1) => {
    const el = row.current;
    const step = (el?.firstElementChild?.clientWidth ?? 0) + 32;
    el?.scrollBy({ left: direction * step, behavior: "smooth" });
  };
  const button = "btn btn-jade size-12 min-h-0 p-0 disabled:opacity-30";

  return (
    <>
      <div className="wrap">
        <div className="flex items-center justify-between gap-6">
          <h2 className="display text-head">{title}</h2>
          <div className="flex shrink-0 gap-2 xl:hidden">
            <button type="button" className={button} aria-label="Back" disabled={seen.from < 0.005} onClick={() => move(-1)}>
              <Arrow flip />
            </button>
            <button type="button" className={button} aria-label="Forward" disabled={seen.from + seen.width > 0.995} onClick={() => move(1)}>
              <Arrow />
            </button>
          </div>
        </div>
        <div className="mb-10 mt-8 h-1.5 overflow-hidden bg-raised xl:invisible xl:mb-8 xl:mt-0" aria-hidden="true">
          <div className="h-full origin-left bg-bone" style={{ transform: `translateX(${seen.from * 100}%) scaleX(${Math.min(1, seen.width)})` }} />
        </div>
      </div>
      <div ref={row} className="moments" tabIndex={0} role="group" aria-label={title}>
        {children}
      </div>
    </>
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`size-6 ${flip ? "-scale-x-100" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}
