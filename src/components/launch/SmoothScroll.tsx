"use client";

import { useEffect } from "react";
import Lenis from "lenis";

let current: Lenis | null = null;

/** Glide to a page offset (instant when smooth scrolling is off). */
export function scrollToY(y: number) {
  if (current) current.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y });
}

// Inertial scrolling for the whole page, so the scroll-linked scenes glide.
// Skipped for reduced-motion users: native scrolling and instant anchor jumps.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
    current = lenis;
    let raf = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // in-page anchors (#work, #contact…) glide instead of jumping
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const href = (e.target as HTMLElement).closest("a")?.getAttribute("href");
      if (!href) return;
      const hash = href.startsWith("/#") ? href.slice(1) : href.startsWith("#") ? href : null;
      if (!hash || window.location.pathname !== "/") return;
      const target = hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.6 });
      history.replaceState(null, "", hash === "#top" ? "/" : hash);
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      lenis.destroy();
      current = null;
    };
  }, []);

  return null;
}
