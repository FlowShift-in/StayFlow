"use client";

import { useEffect, useRef } from "react";
import type { BoardStatus } from "@/lib/hotel/types";

export const statusWords: Record<BoardStatus, string> = {
  free: "Free",
  occupied: "Staying",
  leaving: "Leaving today",
  arriving: "Arriving today",
  cleaning: "Cleaning",
  repair: "Under repair",
};

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors active:translate-y-px disabled:opacity-50 md:min-h-9";

export function Button({
  kind = "plain",
  className = "",
  ...props
}: React.ComponentProps<"button"> & { kind?: "main" | "plain" | "danger" }) {
  const look = {
    main: "bg-text text-white hover:bg-green",
    plain: "border border-control bg-sheet hover:bg-hover",
    danger: "border border-control bg-sheet text-red-ink hover:bg-red-pale",
  }[kind];
  return <button type="button" className={`${buttonBase} ${look} ${className}`} {...props} />;
}

export function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block text-quiet">{label}</span>
      {children}
    </label>
  );
}

export const inputLook =
  "block h-11 w-full min-w-0 rounded-md border border-control bg-sheet px-3 text-base text-text md:h-9 md:text-sm";

export function ErrorText({ children }: { children: string | null }) {
  return (
    <p role="alert" className={children ? "rounded-md bg-red-pale px-3 py-2 text-sm text-red-ink" : "hidden"}>
      {children}
    </p>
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
      className="app fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none bg-sheet p-0 text-text backdrop:bg-ground/45 sm:w-[27rem]"
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-sheet px-5 py-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid size-11 place-items-center rounded-md hover:bg-hover">
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>
        <div className="flex-1 px-5 py-5">{children}</div>
      </div>
    </dialog>
  );
}

export function PageTitle({ title, finding, children }: { title: string; finding: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-1">{finding}</p>
      </div>
      {children}
    </div>
  );
}
