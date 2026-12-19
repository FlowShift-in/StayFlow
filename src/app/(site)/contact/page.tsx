import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { Awning } from "@/components/site/awning";
import { photos } from "@/content/photos";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us about your hotel and be one of the first to use StayFlow.",
};

export default function Contact() {
  const canSend = site.whatsapp || site.email;
  return (
    <section className="grid gap-3 px-[var(--gutter)] lg:grid-cols-12">
      <div className="paper lg:col-span-7">
        <Awning />
        <div className="px-6 py-14 sm:px-12 lg:py-20">
          <h1 className="display max-w-[14ch] text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.95]">
            Tell us about your hotel
          </h1>
          <p className="mb-10 mt-7 max-w-[44ch] text-lead">
            {canSend
              ? "Fill this in and it opens as a ready message for you to send. We keep nothing from this page."
              : "Our WhatsApp number and email will be here soon. Until then you can write your message and copy it."}
          </p>
          <EnquiryForm whatsapp={site.whatsapp} email={site.email} />
        </div>
      </div>
      <div className="relative min-h-72 overflow-hidden lg:col-span-5">
        <Image src={photos.pichola.src} alt={photos.pichola.alt} priority sizes="(min-width: 1024px) 1920px, 180vw" className="drift absolute inset-0 size-full object-cover" />
      </div>
    </section>
  );
}
