"use client";

import { useState } from "react";

type Props = { whatsapp: string | null; email: string | null };

/** Nothing is stored. The form writes a message and the visitor sends it themselves. */
export function EnquiryForm({ whatsapp, email }: Props) {
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState<boolean | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const written = [
      "Hello StayFlow,",
      `I am ${text("name")} from ${text("hotel")}, ${text("town")}.`,
      `We have ${text("rooms")} rooms.`,
      text("note"),
    ]
      .filter(Boolean)
      .join("\n");

    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (button?.value === "whatsapp" && whatsapp) {
      window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(written)}`, "_blank", "noopener");
      return;
    }
    if (button?.value === "email" && email) {
      const subject = encodeURIComponent("StayFlow for my hotel");
      window.location.href = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(written)}`;
      return;
    }
    setMessage(written);
    try {
      await navigator.clipboard.writeText(written);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const field = "mt-2 block w-full rounded-xl border border-control bg-white px-4 py-3 font-normal";
  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <label className="font-semibold">
        Your name
        <input name="name" required maxLength={80} autoComplete="name" className={field} />
      </label>
      <label className="font-semibold">
        Hotel name
        <input name="hotel" required maxLength={80} autoComplete="organization" className={field} />
      </label>
      <label className="font-semibold">
        Town
        <input name="town" required maxLength={80} autoComplete="address-level2" className={field} />
      </label>
      <label className="font-semibold">
        Number of rooms
        <input name="rooms" type="number" min={1} max={500} required inputMode="numeric" className={field} />
      </label>
      <label className="font-semibold sm:col-span-2">
        What gives you trouble today? (optional)
        <textarea name="note" rows={4} maxLength={600} className={field} />
      </label>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        {whatsapp && (
          <button value="whatsapp" className="btn btn-green">
            Send on WhatsApp
          </button>
        )}
        {email && (
          <button value="email" className="btn btn-green">
            Send by email
          </button>
        )}
        {!whatsapp && !email && (
          <button value="copy" className="btn btn-green">
            Copy message
          </button>
        )}
      </div>
      <div aria-live="polite" className="sm:col-span-2">
        {copied !== null && (
          <>
            <p className="font-semibold">
              {copied ? "Message copied." : "Your browser did not allow copying. Select the text below."}
            </p>
            <p className="mt-2 whitespace-pre-line">{message}</p>
          </>
        )}
      </div>
    </form>
  );
}
