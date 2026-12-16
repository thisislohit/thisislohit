"use client";
 

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const v2 = usePathname()?.startsWith("/v2") ?? false;
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/70 backdrop-blur-xl backdrop-saturate-150">
      <nav aria-label="Primary" className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-6 px-5">
        <a href={v2 ? "/v2#top" : "/#top"} className="text-[17px] font-semibold tracking-tight text-fg">
          Lohit<span className={v2 ? "text-[#ff453a]" : "text-link"}>.</span>
        </a>
        <div className="flex items-center gap-4 sm:gap-6">
          <VersionToggle v2={v2} />
          <ul className={`hidden items-center gap-6 ${v2 ? "" : "md:flex"}`}>
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-[13px] text-fg-2 transition-colors hover:text-fg">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={v2 ? "/v2#contact" : "/#contact"}
            className={`rounded-full px-3.5 py-1 text-[13px] font-medium text-white transition-colors ${v2 ? "text-[#141415]! bg-[#ededed] hover:bg-white" : "bg-blue hover:bg-blue-hover"}`}
          >
            Get in touch
          </a>
        </div>
      </nav>
      <motion.div aria-hidden="true" className={`absolute inset-x-0 bottom-[-1px] h-px origin-left ${v2 ? "bg-[#ff453a]" : "bg-link"}`} style={{ scaleX: progress }} />
    </header>
  );
}

// 1.0 = the work I've shipped for companies, 2.0 = my own products, built
// with AI agents. A sliding pill marks the current one.
function VersionToggle({ v2 }: { v2: boolean }) {
  return (
    <div role="group" aria-label="Portfolio version" className="flex rounded-full bg-white/[0.08] p-0.5 ring-1 ring-white/10">
      {[
        { label: "1.0", href: "/", on: !v2, title: "Work for companies" },
        { label: "2.0", href: "/v2", on: v2, title: "Own products, built with AI agents" },
      ].map((o) => (
        <Link
          key={o.label}
          href={o.href}
          title={o.title}
          aria-current={o.on ? "page" : undefined}
          className={`relative rounded-full px-2.5 py-0.5 text-[12px] font-semibold tabular-nums transition-colors ${o.on ? (o.label === "2.0" ? "text-white" : "text-ink") : "text-fg-2 hover:text-fg"}`}
        >
          {o.on && (
            <motion.span
              layoutId="version-pill"
              transition={{ type: "spring", stiffness: 500, damping: 38 }}
              className={`absolute inset-0 rounded-full ${o.label === "2.0" ? "bg-[#d92c22]" : "bg-fg"}`}
            />
          )}
          <span className="relative">{o.label}</span>
        </Link>
      ))}
    </div>
  );
}
