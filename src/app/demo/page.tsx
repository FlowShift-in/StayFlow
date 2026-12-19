import type { Metadata } from "next";
import { RoomBoard } from "@/components/demo/room-board";

export const metadata: Metadata = { title: "Rooms" };

export default function Page() {
  return <RoomBoard />;
}
