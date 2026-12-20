import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { site } from "@/content/site";
import { tourPictures } from "@/content/tour-pictures";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us about your hotel and be one of the first to use StayFlow.",
};

export default function Contact() {
  const canSend = site.whatsapp || site.email;
  return (
    <section className="wrap grid items-center gap-12 pb-16 pt-12 lg:grid-cols-2 lg:pt-16">
      <div>
        <h1 className="title text-title">Tell us about your hotel</h1>
        <p className="mt-6 max-w-[40ch] text-lead">
          {canSend
            ? "Fill this in and it opens as a ready message for you to send. We keep nothing from this page."
            : "Our WhatsApp number and email will be here soon. Until then you can write your message and copy it."}
        </p>
        <Image src={tourPictures[3]} alt="A small model hotel with one room open and its key" sizes="(min-width: 1024px) 45vw, 100vw" className="mt-6 max-lg:hidden" />
      </div>
      <div className="rounded-3xl bg-white p-6 sm:p-10">
        <EnquiryForm whatsapp={site.whatsapp} email={site.email} />
      </div>
    </section>
  );
}
