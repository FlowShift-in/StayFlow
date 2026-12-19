"use client";

import { Mark } from "@/components/mark";
import { formatDate } from "@/lib/hotel/dates";
import { arrivalFor, boardStatus, currentBill, dayReport, guestInRoom } from "@/lib/hotel/hotel";
import { formatRupees } from "@/lib/hotel/money";
import type { BoardStatus, Room, Stay } from "@/lib/hotel/types";
import { useDesk } from "./shell";
import { Button, PageTitle, statusWords } from "./ui";

const tileLook: Record<BoardStatus, string> = {
  free: "border-control bg-sheet hover:bg-hover",
  occupied: "border-green-pale bg-green-pale hover:border-green",
  leaving: "border-amber-pale bg-amber-pale hover:border-amber-ink",
  arriving: "border-green bg-sheet hover:bg-hover",
  cleaning: "border-line bg-frame hover:border-control",
  repair: "border-red-pale bg-red-pale hover:border-red-ink",
};

const statusOrder: BoardStatus[] = ["free", "arriving", "occupied", "leaving", "cleaning", "repair"];

export function RoomBoard() {
  const { hotel, open } = useDesk();
  const report = dayReport(hotel);
  const floors = [...new Set(hotel.rooms.map((r) => r.floor))];
  const counts = new Map<BoardStatus, number>();
  for (const room of hotel.rooms) {
    const status = boardStatus(hotel, room);
    counts.set(status, (counts.get(status) ?? 0) + 1);
  }

  const toCollect = report.leavingPending.reduce((sum, s) => sum + Math.max(0, currentBill(hotel, s).balance), 0);
  const leaving = report.leavingPending.length;
  const finding =
    leaving === 0
      ? `Nobody is left to check out today. ${report.occupied} of ${report.sellable} rooms are given.`
      : `${leaving} ${leaving === 1 ? "guest leaves" : "guests leave"} today with ${formatRupees(toCollect)} still to collect.`;

  return (
    <>
      <PageTitle title="Rooms" finding={finding}>
        <Button kind="main" onClick={() => open({ kind: "booking" })}>
          New booking
        </Button>
      </PageTitle>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
        <div>
          <ul className="mb-5 flex flex-wrap gap-x-5 gap-y-2">
            {statusOrder.map((status) => (
              <li key={status} className="flex items-center gap-2">
                <span className={`size-3.5 rounded-sm border ${tileLook[status]}`} aria-hidden="true" />
                {statusWords[status]} <span className="font-semibold tabular-nums">{counts.get(status) ?? 0}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-6">
            {floors.map((floor) => (
              <section key={floor} aria-label={`Floor ${floor}`}>
                <h2 className="mb-2 text-quiet">Floor {floor}</h2>
                <div className="grid grid-cols-2 gap-2 min-[30rem]:grid-cols-3 md:grid-cols-4 min-[100rem]:grid-cols-7">
                  {hotel.rooms
                    .filter((r) => r.floor === floor)
                    .map((room) => (
                      <Tile key={room.number} room={room} />
                    ))}
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
          <TodayList title="Leaving today" empty="Everyone due to leave has checked out." stays={report.leavingPending} />
          <TodayList title="Arriving today" empty="Everyone due today has arrived." stays={report.arrivalsPending} />
        </div>
      </div>
    </>
  );
}

function Tile({ room }: { room: Room }) {
  const { hotel, open } = useDesk();
  const status = boardStatus(hotel, room);
  const type = hotel.roomTypes.find((t) => t.id === room.typeId)!;
  const stay = guestInRoom(hotel, room.number) ?? (status === "arriving" ? arrivalFor(hotel, room.number) : undefined);
  const keyOnBoard = !guestInRoom(hotel, room.number);

  return (
    <button
      type="button"
      onClick={() => open({ kind: "room", room: room.number })}
      className={`flex min-h-24 flex-col rounded-lg border p-3 text-left transition-colors ${tileLook[status]}`}
    >
      <span className="flex w-full items-start justify-between">
        <span className="text-lg font-semibold leading-none tabular-nums">{room.number}</span>
        {keyOnBoard && <Mark className="h-4 text-quiet" />}
      </span>
      <span className="mt-1 text-xs text-quiet">{type.name}</span>
      <span className="mt-auto w-full pt-2">
        <span className="block truncate font-medium">{stay ? stay.guest.name : statusWords[status]}</span>
        <span className="block text-xs">
          {!stay && status === "free" && formatRupees(type.rate)}
          {stay && status === "occupied" && `Until ${formatDate(stay.to)}`}
          {stay && status !== "occupied" && statusWords[status]}
        </span>
      </span>
    </button>
  );
}

function TodayList({ title, empty, stays }: { title: string; empty: string; stays: Stay[] }) {
  const { hotel, open } = useDesk();
  return (
    <section className="rounded-lg border border-line p-4">
      <h2 className="text-base font-semibold">{title}</h2>
      {stays.length === 0 ? (
        <p className="mt-2 text-quiet">{empty}</p>
      ) : (
        <ul className="mt-1 divide-y divide-line">
          {stays.map((stay) => {
            const { balance, paid } = currentBill(hotel, stay);
            const inside = stay.status === "in-house";
            return (
              <li key={stay.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {stay.room} {stay.guest.name}
                  </span>
                  <span className="block text-quiet tabular-nums">
                    {inside
                      ? balance === 0
                        ? "Bill settled"
                        : balance > 0
                          ? `${formatRupees(balance)} to pay`
                          : `${formatRupees(-balance)} to refund`
                      : paid > 0
                        ? `${formatRupees(paid)} advance`
                        : "No advance"}
                  </span>
                </span>
                <Button className="shrink-0" onClick={() => open({ kind: "room", room: stay.room })}>
                  {inside ? "Settle" : "Check in"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
