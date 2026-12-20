import type { StaticImageData } from "next/image";
import start from "@/pictures/tour-0.webp";
import rooms from "@/pictures/tour-1.webp";
import booking from "@/pictures/tour-2.webp";
import checkIn from "@/pictures/tour-3.webp";
import bill from "@/pictures/tour-4.webp";
import cleaning from "@/pictures/tour-5.webp";
import cash from "@/pictures/tour-6.webp";
import phone from "@/pictures/tour-7.webp";

/** Stills of the 3D hotel, one per chapter. `npm run pictures` makes them again. */
export const tourPictures: StaticImageData[] = [start, rooms, booking, checkIn, bill, cleaning, cash, phone];
