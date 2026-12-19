"use client";

import { useSyncExternalStore } from "react";
import { todayInIndia } from "@/lib/hotel/dates";
import { HotelError } from "@/lib/hotel/hotel";
import { sampleHotel } from "@/lib/hotel/sample";
import type { Hotel } from "@/lib/hotel/types";

/**
 * The demo hotel lives in this browser only. It starts fresh every day, because
 * the sample guests arrive and leave around today's date.
 */
const KEY = "stayflow-demo-v1";

let hotel: Hotel | null = null;
const listeners = new Set<() => void>();

function read(): Hotel {
  const today = todayInIndia();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Hotel | null;
    if (saved?.today === today && Array.isArray(saved.stays) && Array.isArray(saved.rooms)) return saved;
  } catch {
    // Storage is blocked or damaged: use a fresh sample hotel.
  }
  return sampleHotel(today);
}

function set(next: Hotel) {
  hotel = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is full or blocked: the demo still works until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return;
  hotel = read();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Null on the server and during the first paint. */
export function useStoredHotel(): Hotel | null {
  return useSyncExternalStore(
    subscribe,
    () => (hotel ??= read()),
    () => null,
  );
}

/** Applies one change. Returns a message for the front desk if a rule stops it. */
export function change(action: (hotel: Hotel) => Hotel): string | null {
  try {
    set(action(hotel ?? read()));
    return null;
  } catch (error) {
    if (error instanceof HotelError) return error.message;
    throw error;
  }
}

export function startAgain() {
  set(sampleHotel(todayInIndia()));
}
