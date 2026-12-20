"use client";

import { useEffect, useRef } from "react";
import type { BoardStatus } from "@/lib/hotel/types";

/** Five words and five colours. A guest who leaves today is still a guest in the room. */
export const roomLook: Record<BoardStatus, { word: string; tile: string; dot: string }> = {
  free: { word: "Free", tile: "bg-free-pale hover:bg-free", dot: "bg-free" },
  arriving: { word: "Booked", tile: "bg-white ring-2 ring-inset ring-guest hover:bg-guest-pale", dot: "border-2 border-guest bg-white" },
  occupied: { word: "Guest", tile: "bg-guest-pale hover:bg-guest hover:text-white", dot: "bg-guest" },
  leaving: { word: "Guest", tile: "bg-guest-pale hover:bg-guest hover:text-white", dot: "bg-guest" },
  cleaning: { word: "Cleaning", tile: "bg-clean-pale hover:bg-clean", dot: "bg-clean" },
  repair: { word: "Repair", tile: "bg-fix-pale hover:bg-fix", dot: "bg-fix" },
};

export function Button({
  kind = "plain",
  className = "",
  ...props
}: React.ComponentProps<"button"> & { kind?: "main" | "plain" | "quiet" }) {
  const look = {
    main: "bg-green text-white hover:bg-green-deep",
    plain: "border border-control bg-white hover:bg-hover",
    quiet: "text-green hover:bg-green-pale",
  }[kind];
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center rounded-xl px-4 font-semibold transition-colors active:translate-y-px disabled:opacity-50 ${look} ${className}`}
      {...props}
    />
  );
}

export function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-medium">{label}</span>
      {children}
    </label>
  );
}

export const inputLook = "block h-12 w-full min-w-0 rounded-xl border border-control bg-white px-3.5 text-base";

export function ErrorText({ children }: { children: string | null }) {
  return (
    <p role="alert" className={children ? "rounded-xl bg-red-pale px-4 py-3 font-medium text-red" : "hidden"}>
      {children}
    </p>
  );
}

/** Less used things, folded away until someone wants them. */
export function More({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="rounded-xl border border-line">
      <summary className="flex min-h-12 items-center justify-between gap-4 px-4 font-semibold">
        {label}
        <svg viewBox="0 0 20 20" className="turn size-4 shrink-0 text-green" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M10 2v16M2 10h16" />
        </svg>
      </summary>
      <div className="space-y-4 px-4 pb-4 pt-1">{children}</div>
    </details>
  );
}

/** A panel from the right edge, full screen on a phone. Escape and the close button both leave it. */
export function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    return () => el?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 text-base text-ink backdrop:bg-ink/40 sm:w-[29rem]"
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between bg-white px-6 py-4">
          <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-hover">
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m4 4 12 12M16 4 4 16" />
            </svg>
          </button>
        </div>
        <div className="flex-1 px-6 pb-8 pt-1">{children}</div>
      </div>
    </dialog>
  );
}

export function PageTitle({ title, note, children }: { title: string; note: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-soft">{note}</p>
      </div>
      {children}
    </div>
  );
}
