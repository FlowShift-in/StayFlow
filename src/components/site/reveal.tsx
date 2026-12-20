"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Brings in parts marked `data-reveal` as they scroll into view. Each gets a paused
 * animation rather than a changed attribute or style, so React's markup stays untouched
 * and without this script everything is simply visible.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = new Map<Element, Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          waiting.get(entry.target)?.play();
          waiting.delete(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
      if (el.getBoundingClientRect().top <= window.innerHeight) continue;
      const animation = el.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], {
        duration: 700,
        delay: Number(el.style.getPropertyValue("--i") || 0) * 80,
        easing: "cubic-bezier(.2, .7, .2, 1)",
        fill: "backwards",
      });
      animation.pause();
      waiting.set(el, animation);
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      waiting.forEach((animation) => animation.cancel());
    };
  }, [pathname]);
  return null;
}
