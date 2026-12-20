"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import type { HotelScene } from "./hotel-scene";

export type Chapter = { id: string; picture: StaticImageData; children: React.ReactNode };

/**
 * The scroll story. The hotel stays on screen while the words change.
 *
 * Every chapter is ordinary text in the page. When 3D cannot run, or the visitor
 * has asked for less motion, the chapters become a plain page with still pictures.
 */
export function HotelTour({ chapters }: { chapters: Chapter[] }) {
  const tour = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = tour.current!;
    const surface = canvas.current!;
    const words = [...root.querySelectorAll<HTMLElement>("[data-chapter]")];
    const last = words.length - 1;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    let scene: HotelScene | null = null;
    let ended = false;
    let visible = true;
    let request = 0;
    let shown = -1;
    let before = 0;

    const target = () => {
      const box = root.getBoundingClientRect();
      const stage = surface.parentElement!;
      // The stage rests below the header, so the story starts when the block reaches it.
      const passed = parseFloat(getComputedStyle(stage).top) - box.top;
      return Math.min(1, Math.max(0, passed / (box.height - stage.clientHeight))) * last;
    };

    /** Only the words of the current chapter can be seen, clicked or reached by keyboard. */
    const placeWords = (p: number) => {
      words.forEach((el, i) => {
        const gap = p - i;
        const seen = 1 - Math.min(1, Math.max(0, (Math.abs(gap) - 0.26) / 0.18));
        el.style.opacity = String(seen);
        el.style.transform = `translateY(${gap * -70}px)`;
        el.style.visibility = seen > 0.02 ? "visible" : "hidden";
      });
    };

    const frame = (now: number) => {
      request = 0;
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;
      const goal = target();
      if (shown < 0) shown = goal;
      shown += (goal - shown) * (1 - Math.exp(-dt * 8));
      if (Math.abs(goal - shown) < 0.0005) shown = goal;
      placeWords(shown);
      scene?.render(shown, now / 1000);
      // The hotel sways on the first screen and the key turns. Everything else rests.
      const idle = scene !== null && (shown < 0.5 || (shown > 2.6 && shown < 3.6));
      if (visible && (shown !== goal || idle)) wake();
    };
    const wake = () => {
      if (!request && !ended && visible && root.dataset.mode !== "still") request = requestAnimationFrame(frame);
    };

    const fit = () => {
      scene?.resize(surface.clientWidth, surface.clientHeight, Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 2 : 1.75));
      wake();
    };
    const beStill = () => {
      // A frame that is still waiting would hide the words again.
      cancelAnimationFrame(request);
      request = 0;
      delete root.dataset.ready;
      root.dataset.mode = "still";
      words.forEach((el) => el.removeAttribute("style"));
    };

    const calmer = () => calm.matches && beStill();

    const start = async () => {
      if (calm.matches) return beStill();
      try {
        const { createHotelScene } = await import("./hotel-scene");
        const made = await createHotelScene(surface, getComputedStyle(root).fontFamily);
        if (ended || root.dataset.mode === "still") return made.dispose();
        scene = made;
        fit();
        root.dataset.ready = "true";
      } catch {
        if (!ended) beStill();
      }
    };

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const size = new ResizeObserver(fit);
    watch.observe(root);
    size.observe(surface);
    window.addEventListener("scroll", wake, { passive: true });
    calm.addEventListener("change", calmer);
    wake();
    start();

    return () => {
      ended = true;
      cancelAnimationFrame(request);
      watch.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", wake);
      calm.removeEventListener("change", calmer);
      scene?.dispose();
    };
  }, []);

  return (
    <div ref={tour} className="tour" style={{ "--chapters": chapters.length } as React.CSSProperties}>
      <div className="tour-stage">
        <canvas ref={canvas} aria-hidden="true" />
        {chapters.map(({ id, picture, children }, i) => (
          <section key={id} data-chapter className="tour-chapter">
            <div className="tour-words">{children}</div>
            <Image src={picture} alt="" priority={i === 0} sizes="(min-width: 1024px) 50vw, 100vw" className="tour-picture" />
          </section>
        ))}
      </div>
    </div>
  );
}
