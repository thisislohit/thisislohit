// The 2.0 look: a quiet dark studio. Graphite surfaces and hairlines,
// Instrument Serif for headlines, Geist for text and Geist Mono for meta.
// Red is the only colour in the chrome, and it stays small: a dot, a figure.
// 1.0 keeps its own Apple-style look.

export const RED = "#ff453a";

export const serif = "font-[family-name:var(--font-serif)] font-normal";
export const mono = "font-[family-name:var(--font-mono)]";

/** page width and side padding, shared by every section */
export const wrap = "mx-auto w-full max-w-[1200px] px-6 sm:px-8";

/** text roles */
export const t1 = "text-[#ededed]";
export const t2 = "text-[#a1a1a6]";
export const t3 = "text-[#85858b]";

/** surfaces */
export const panel = "rounded-[20px] bg-[#161617] ring-1 ring-white/[0.06]";
export const hairline = "border-white/[0.08]";

/** one easing for everything */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** the one entrance: a short fade and rise when a block scrolls in */
export const enter = (i = 0) => ({
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-10%" },
  transition: { duration: 0.5, delay: Math.min(i, 5) * 0.05, ease: EASE },
});
