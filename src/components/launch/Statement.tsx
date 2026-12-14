"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

const TEXT =
  "I build Flutter apps for payments and hospitality. Point of sale, Tap to Pay, live order screens. Offline-first, wired to real hardware, shipped to Android, iOS and Windows.";

// Each word lights up as it scrolls past, like a launch-page manifesto.
// The dim state still passes 3:1 contrast for this large text.
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = TEXT.split(" ");

  return (
    <section aria-label="What I do" className="mx-auto max-w-5xl px-6 py-32 sm:py-48">
      <p ref={ref} className="text-[32px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[48px] lg:text-[56px]">
        {words.map((w, i) =>
          reduce ? (
            <span key={i}>{w} </span>
          ) : (
            <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
              {w}
            </Word>
          ),
        )}
      </p>
    </section>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const color = useTransform(progress, range, ["#636366", "#f5f5f7"]);
  return <motion.span style={{ color }}>{children} </motion.span>;
}
