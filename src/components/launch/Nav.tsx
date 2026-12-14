"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- in-page anchors: SmoothScroll glides to them, next/link would jump */

import { motion, useScroll, useSpring } from "framer-motion";

const LINKS = [
  { label: "Work", href: "/#work" },
  { label: "Tap to Pay", href: "/#tap-to-pay" },
  { label: "Side project", href: "/#side-project" },
  { label: "Skills", href: "/#skills" },
];

// Thin translucent bar, like a product page's local nav, with a hairline
// that fills as you scroll.
export function Nav() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/70 backdrop-blur-xl backdrop-saturate-150">
      <nav aria-label="Primary" className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-6 px-5">
        <a href="/#top" className="text-[17px] font-semibold tracking-tight text-fg">
          Lohit<span className="text-link">.</span>
        </a>
        <div className="flex items-center gap-6">
          <ul className="hidden items-center gap-6 md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-[13px] text-fg-2 transition-colors hover:text-fg">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="/#contact"
            className="rounded-full bg-blue px-3.5 py-1 text-[13px] font-medium text-white transition-colors hover:bg-blue-hover"
          >
            Get in touch
          </a>
        </div>
      </nav>
      <motion.div aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-link" style={{ scaleX: progress }} />
    </header>
  );
}
