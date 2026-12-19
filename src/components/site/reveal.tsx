"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Brings in parts marked `data-reveal` as they scroll into view. Only parts below
 * the first screen are hidden, and only once this script runs, so nothing is lost without it.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-reveal", "seen");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of document.querySelectorAll("[data-reveal]")) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.setAttribute("data-reveal", "wait");
        observer.observe(el);
      }
    }
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
