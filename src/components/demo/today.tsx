"use client";

import { formatDate } from "@/lib/hotel/dates";
import { arrivalFor, boardStatus, currentBill, dayReport, guestInRoom, setRoomCondition } from "@/lib/hotel/hotel";
import { formatRupees } from "@/lib/hotel/money";
import type { BoardStatus, Room } from "@/lib/hotel/types";
import { Guide } from "./guide";
import { useDesk } from "./shell";
import { change } from "./store";
import { Button, PageTitle, roomLook } from "./ui";

const legend: BoardStatus[] = ["free", "arriving", "occupied", "cleaning", "repair"];

export function Today() {
  const { hotel, open } = useDesk();
  const report = dayReport(hotel);
  const toClean = hotel.rooms.filter((r) => r.condition === "cleaning" && !guestInRoom(hotel, r.number));
  const floors = [...new Set(hotel.rooms.map((r) => r.floor))];
  const words = hotel.rooms.map((r) => roomLook[boardStatus(hotel, r)].word);

  return (
    <>
      <PageTitle title="Today" note={formatDate(hotel.today, true)}>
        <Button kind="main" onClick={() => open({ kind: "booking" })}>
          New booking
        </Button>
      </PageTitle>

      <Guide />

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Work title="Arriving" done="Everyone has arrived.">
          {report.arrivalsPending.map((s) => (
            <Task key={s.id} name={s.guest.name} note={`Room ${s.room}`} action="Check in" onClick={() => open({ kind: "room", room: s.room })} />
          ))}
        </Work>
        <Work title="Leaving" done="Everyone has left.">
          {report.leavingPending.map((s) => {
            const { balance } = currentBill(hotel, s);
            const money = balance > 0 ? `${formatRupees(balance)} to pay` : balance < 0 ? `${formatRupees(-balance)} to give back` : "paid";
            return (
              <Task key={s.id} name={s.guest.name} note={`Room ${s.room},`} money={money} action="Check out" onClick={() => open({ kind: "room", room: s.room })} />
            );
          })}
        </Work>
        <Work title="To clean" done="All rooms are clean.">
          {toClean.map((r) => (
            <Task
              key={r.number}
              name={`Room ${r.number}`}
              note={hotel.roomTypes.find((t) => t.id === r.typeId)!.name}
              action="Mark clean"
              onClick={() => change((h) => setRoomCondition(h, r.number, "ready"))}
            />
          ))}
        </Work>
      </div>

      <section className="mt-4 rounded-2xl bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <h2 className="text-xl font-bold tracking-tight">All rooms</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {legend.map((status) => {
              const { word, dot } = roomLook[status];
              return (
                <li key={status} className="flex items-center gap-2">
                  <span className={`size-4 rounded ${dot}`} aria-hidden="true" />
                  {word} <span className="font-bold tabular-nums">{words.filter((w) => w === word).length}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mt-5 space-y-3">
          {floors.map((floor) => (
            <div key={floor} role="group" aria-label={`Floor ${floor}`} className="grid grid-cols-4 gap-2 md:grid-cols-7">
              {hotel.rooms
                .filter((r) => r.floor === floor)
                .map((room) => (
                  <Tile key={room.number} room={room} />
                ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Tile({ room }: { room: Room }) {
  const { hotel, open } = useDesk();
  const look = roomLook[boardStatus(hotel, room)];
  const stay = guestInRoom(hotel, room.number) ?? arrivalFor(hotel, room.number);
  return (
    <button
      type="button"
      onClick={() => open({ kind: "room", room: room.number })}
      className={`flex min-h-20 min-w-0 flex-col justify-between rounded-xl p-2.5 text-left sm:p-3 transition-colors ${look.tile}`}
    >
      <span className="text-xl font-bold leading-none tabular-nums">{room.number}</span>
      <span className="text-sm font-medium">
        {look.word}
        {stay && <span className="sr-only">, {stay.guest.name}</span>}
      </span>
    </button>
  );
}

function Work({ title, done, children }: { title: string; done: string; children: React.ReactNode[] }) {
  return (
    <section className="rounded-2xl bg-white p-4 sm:p-6">
      <h2 className="text-xl font-bold tracking-tight">
        {title} {children.length > 0 && <span className="text-soft tabular-nums">{children.length}</span>}
      </h2>
      {children.length > 0 ? <ul className="mt-4 space-y-4">{children}</ul> : <p className="mt-4 text-soft">{done}</p>}
    </section>
  );
}

function Task({ name, note, money, action, onClick }: { name: string; note: string; money?: string; action: string; onClick: () => void }) {
  return (
    <li className="flex items-center justify-between gap-3">
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block text-soft tabular-nums">
          {note} {money && <span className="whitespace-nowrap">{money}</span>}
        </span>
      </span>
      <Button className="shrink-0" aria-label={`${action} ${name}`} onClick={onClick}>
        {action}
      </Button>
    </li>
  );
}
