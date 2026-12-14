"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { apps, companies, type AppShowcase } from "@/data/apps";
import { Phone3D, type Twin } from "./Phone3D";
import { AppScreen, StatusBar } from "./AppScreen";
import { StoreButtons } from "./StoreButtons";
import { scrollToY } from "./SmoothScroll";

const EASE = [0.16, 1, 0.3, 1] as const;
const N = apps.length;

// Each chapter shows its app on one or more devices ("stages"): the phone (or
// iPhone + Android pair), a tablet, a Windows monitor. A chapter with more
// stages gets more scroll, split evenly between them; within a stage the
// screenshots step by.
type StageKind = "phone" | "tablet" | "desktop";
interface Stage {
  kind: StageKind;
  label: string;
  shots: string[];
}
const pair = (a: AppShowcase) => !!(a.screenshots?.length && a.platforms?.includes("iOS") && a.platforms.includes("Android"));
// Android-only phone app with screenshots: shown on the Galaxy, in front
const androidOnly = (a: AppShowcase) => !!(a.screenshots?.length && a.device !== "tablet" && a.platforms?.includes("Android") && !a.platforms.includes("iOS"));
function stagesOf(a: AppShowcase): Stage[] {
  const s: Stage[] =
    a.device === "tablet"
      ? [{ kind: "tablet", label: "Tablet", shots: a.screenshots ?? [] }]
      : [{ kind: "phone", label: pair(a) ? "iPhone & Android" : androidOnly(a) ? "Android" : "Phone", shots: a.screenshots ?? [] }];
  if (a.tabletShots?.length) s.push({ kind: "tablet", label: "Tablet", shots: a.tabletShots });
  if (a.desktopShots?.length) s.push({ kind: "desktop", label: "Windows", shots: a.desktopShots });
  return s;
}
const STAGES = apps.map(stagesOf);
// scroll per stage: 1 for the first, 0.7 for each extra device, and more for
// long runs of screenshots so each screen still gets ~a quarter of a scroll
const STAGE_W = STAGES.map((s) => s.map((st, k) => (k ? 0.7 : 1) * Math.max(1, st.shots.length / 4)));
const WEIGHTS = STAGE_W.map((w) => w.reduce((x, y) => x + y, 0));
const STARTS = WEIGHTS.map((_, i) => WEIGHTS.slice(0, i).reduce((x, y) => x + y, 0));
const TOTAL = WEIGHTS.reduce((x, y) => x + y, 0);

/** Smoothly scroll the page to a named section (respects reduced motion via scrollToY). */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY);
}

/** Smoothly scroll directly to an app's chapter and 3D device model. */
export function scrollToApp(id: string) {
  if (id === "bus-tracking") {
    scrollToSection("side-project");
    return;
  }
  const idx = apps.findIndex((a) => a.id === id);
  if (idx < 0) return;
  const track = document.getElementById("work-track");
  if (!track) {
    scrollToSection("work");
    return;
  }
  const v = (STARTS[idx] + 0.02) / TOTAL;
  const top = track.getBoundingClientRect().top + window.scrollY;
  scrollToY(top + v * (track.offsetHeight - window.innerHeight));
}

/** where scroll progress v (0..1) lands: chapter, stage, screenshot, and chapter units for the sway */
function locate(v: number) {
  const u = Math.min(TOTAL - 1e-6, Math.max(0, v * TOTAL));
  let i = 0;
  while (i < N - 1 && u >= STARTS[i + 1]) i++;
  const local = Math.min(0.999, (u - STARTS[i]) / WEIGHTS[i]);
  const stages = STAGES[i];
  let rest = local * WEIGHTS[i];
  let stage = 0;
  while (stage < stages.length - 1 && rest >= STAGE_W[i][stage]) rest -= STAGE_W[i][stage++];
  const within = Math.min(0.999, rest / STAGE_W[i][stage]);
  const shot = Math.floor(within * Math.max(1, stages[stage].shots.length));
  return { i, stage, shot, chapter: i + local };
}

const APP_ICONS: Record<string, { src: string; bg: string; splash?: string; splashBg?: string }> = {
  "grafterr-pos": { src: "/apps/grafterr-pos/icon.png", bg: "#f7f7f7" },
  "grafterr-go": { src: "/apps/grafterr-go/icon.png", bg: "#ffffff" },
  "collection-display": { src: "/apps/collection-display/icon.png", bg: "#dfb44c" },
  "grafterr-driver": { src: "/apps/grafterr-driver/icon.png", bg: "#85cbe0" },
  sevaki: { src: "/apps/sevaki/icon.png", bg: "#ffffff", splash: "/apps/sevaki/splash.jpg", splashBg: "#5d4198" },
  earnivo: { src: "/apps/earnivo/icon.png", bg: "#f9f1ea", splash: "/apps/earnivo/splash.jpg", splashBg: "#211818" },
  finmkt: { src: "/apps/finmkt/icon.png", bg: "#004ea8" },
};

// The career, as one pinned scene: the phone holds still in the middle while
// scrolling swaps the app on its screen, and the story (company, dates,
// features) changes around it. A rail at the top tracks the companies.
export function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(stageRef, { once: true, amount: 0.35 });
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [hasSwitched, setHasSwitched] = useState(false);
  const [stage, setStage] = useState(0);
  const [shot, setShot] = useState(0);

  useMotionValueEvent(p, "change", (v) => {
    const at = locate(v);
    if (at.i !== index) {
      setHasSwitched(true);
      setDir(at.i > index ? 1 : -1);
      setIndex(at.i);
    }
    setStage(at.stage);
    setShot(at.shot);
  });

  // a slow sway per scene keeps the devices alive while you scroll (radians)
  const rotateY = useTransform(p, (v) => (reduce ? 0 : Math.sin(locate(v).chapter * Math.PI) * -0.28));
  const rotateX = useTransform(p, (v) => (reduce ? 0 : Math.cos(locate(v).chapter * Math.PI * 2) * 0.05));
  const sweep = useTransform(p, (v) => locate(v).chapter % 1);
  const rail = useTransform(p, [0, 1], [0, 1]);
  const app = apps[index];
  const stages = STAGES[index];
  const current = stages[Math.min(stage, stages.length - 1)];
  const twin = useMemo<Twin | null>(
    () =>
      current.kind === "phone" && (pair(app) || androidOnly(app))
        ? { shots: current.shots, shot, bg: app.screenBg ?? "#000", bgs: app.shotBg, tone: app.screenTone ?? "dark", tones: app.shotTone, androidOnly: androidOnly(app) }
        : null,
    [app, current, shot],
  );
  const tablet = useMemo(() => (current.kind === "tablet" && current.shots.length ? { shots: current.shots, shot } : null), [current, shot]);
  const desktop = useMemo(() => (current.kind === "desktop" && current.shots.length ? { shots: current.shots, shot } : null), [current, shot]);

  // a platform pill scrolls to the start of that stage, so scroll stays the one source of truth
  const goToStage = (k: number) => {
    const el = ref.current;
    if (!el) return;
    const v = (STARTS[index] + STAGE_W[index].slice(0, k).reduce((x, y) => x + y, 0) + 0.02) / TOTAL;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + v * (el.offsetHeight - window.innerHeight));
  };

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="mx-auto max-w-4xl px-6 pb-16 pt-24 text-center sm:pt-32">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, ease: EASE }}
          className="text-[17px] font-semibold text-link"
        >
          The work
        </motion.p>
        <motion.h2
          id="work-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1, delay: 0.05, ease: EASE }}
          className="mt-2 text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[64px]"
        >
          {companies.length} companies.
          <br />
          <span className="text-fg-3">{N} apps. One scroll.</span>
        </motion.h2>
      </div>

      {/* everything the pinned scene shows, for screen readers in one go */}
      <ol className="sr-only">
        {apps.map((a) => (
          <li key={a.id}>
            <h3>
              {a.name}, {a.company}, {a.period}
            </h3>
            <p>
              {a.headline} {a.summary}
            </p>
            <p>Features: {a.features.join(", ")}.</p>
            {a.platforms && <p>Runs on: {a.platforms.join(", ")}.</p>}
            <StoreButtons app={a} />
          </li>
        ))}
      </ol>

      <div ref={ref} id="work-track" className="relative" style={{ height: `${TOTAL * 90 + 100}vh` }}>
        <div ref={stageRef} aria-hidden="true" className="sticky top-0 flex h-svh flex-col overflow-hidden pt-12">
          {/* company rail + app switcher bar */}
          <div className="mx-auto w-full max-w-6xl px-5 pt-4 sm:pt-6">
            <div className="flex gap-2">
              {companies.map((c) => {
                const active = index >= c.first && index < c.first + c.count;
                return (
                  <div key={c.name} className="min-w-0" style={{ flex: c.count }}>
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => scrollToApp(apps[c.first].id)}
                      className={`block w-full truncate text-left text-[11px] font-medium transition-colors duration-500 sm:text-[13px] ${
                        active ? "text-fg" : "text-fg-3 hover:text-fg-2"
                      }`}
                    >
                      {c.name}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="relative mt-2 h-[3px] overflow-hidden rounded-full bg-white/10">
              <motion.div className="absolute inset-0 origin-left rounded-full bg-link" style={{ scaleX: rail }} />
            </div>

            {/* interactive app switcher strip so Grafterr POS / GO / Collection / Driver stay clearly distinct */}
            <div className="mt-2.5 hidden flex-wrap items-center justify-center gap-1.5 [@media(min-width:768px)_and_(min-height:600px)]:flex">
              {apps.map((a, i) => {
                const active = i === index;
                const icon = APP_ICONS[a.id];
                return (
                  <button
                    key={a.id}
                    type="button"
                    tabIndex={-1}
                    onClick={() => scrollToApp(a.id)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium transition-all duration-300 ${
                      active ? "bg-white/[0.13] text-fg ring-1 ring-white/25" : "text-fg-3 hover:bg-white/[0.06] hover:text-fg-2"
                    }`}
                  >
                    <span
                      className="relative h-4 w-4 shrink-0 overflow-hidden rounded-[4px]"
                      style={{ background: icon?.bg ?? a.accent }}
                    >
                      {icon ? (
                        <Image src={icon.src} alt="" fill sizes="16px" className="object-cover scale-[1.06]" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[9px] font-bold text-white">{a.name[0]}</span>
                      )}
                    </span>
                    <span className="whitespace-nowrap">{a.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-rows-[auto_1fr_auto] items-center gap-4 px-5 py-4 lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-1 lg:gap-10 lg:py-8">
            {/* story */}
            <div className="relative min-h-[132px] text-center sm:min-h-[150px] lg:min-h-[340px] lg:text-left">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, y: dir * 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: dir * -28 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="lg:absolute lg:inset-x-0 lg:top-1/2 lg:-translate-y-1/2"
                >
                  <p className="text-[12px] font-medium text-fg-3 sm:text-[14px]">
                    <span className="tabular-nums text-fg-2">{String(index + 1).padStart(2, "0")}</span> / {String(N).padStart(2, "0")} · {app.company}
                    <span className="hidden sm:inline"> · {app.period}</span>
                  </p>
                  <p className="mt-2 flex items-center justify-center gap-2 text-[15px] font-semibold sm:text-[19px] lg:justify-start" style={{ color: app.accent }}>
                    {APP_ICONS[app.id] && (
                      <span
                        className="relative inline-block h-5 w-5 shrink-0 overflow-hidden rounded-[5px] ring-1 ring-white/15 sm:h-6 sm:w-6 sm:rounded-[6px]"
                        style={{ background: APP_ICONS[app.id].bg }}
                      >
                        <Image src={APP_ICONS[app.id].src} alt="" fill sizes="24px" className="object-cover scale-[1.06]" />
                      </span>
                    )}
                    <span>{app.name}</span>
                  </p>
                  <p className="mt-1 text-[26px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[36px] lg:text-[44px]">{app.headline}</p>
                  <p className="mt-4 hidden text-[17px] leading-relaxed text-fg-2 lg:block">{app.summary}</p>
                  <div className="mt-5 hidden lg:block">
                    <StoreButtons app={app} decorative />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* phone */}
            <div className="relative flex min-h-0 items-center justify-center self-stretch">
              <motion.div
                className="absolute h-[60%] w-[120%] rounded-full opacity-40 blur-[90px]"
                animate={{ backgroundColor: app.accent }}
                transition={{ duration: 0.8 }}
              />
              <Phone3D
                className="h-full w-full lg:w-[min(560px,54svh)]"
                fill={0.9}
                twin={twin}
                tablet={tablet}
                desktop={desktop}
                rotateY={rotateY}
                rotateX={rotateX}
                sweep={reduce ? undefined : sweep}
                fallbackClassName="w-[min(56vw,26svh)] lg:w-[min(320px,33svh)]"
                screen={
                  <div className="relative h-full w-full overflow-hidden bg-[#060914]">
                    {/* Blurred iOS Home Screen wallpaper visible behind cards while closing/switching apps */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(90% 60% at 80% 18%, rgba(168, 36, 72, 0.45) 0%, transparent 60%), radial-gradient(85% 60% at 20% 35%, rgba(0, 113, 227, 0.52) 0%, transparent 60%), #070913",
                      }}
                    >
                      <div className="grid grid-cols-4 gap-[4.5cqw] px-[6cqw] pt-[24cqw] opacity-30 blur-[6px]">
                        {Array.from({ length: 12 }, (_, k) => (
                          <span key={k} className="aspect-square rounded-[22%] bg-white/25" />
                        ))}
                      </div>
                    </div>

                    {(inView || reduce) && (
                      <AnimatePresence initial custom={dir}>
                        <motion.div
                          key={app.id}
                          custom={dir}
                          variants={
                            reduce
                              ? {
                                  enter: { opacity: 1, scale: 1, x: "0%", borderRadius: "0cqw" },
                                  center: { opacity: 1, scale: 1, x: "0%", borderRadius: "0cqw" },
                                  exit: { opacity: 0, scale: 1, x: "0%", borderRadius: "0cqw" },
                                }
                              : {
                                  enter: (d: number) =>
                                    hasSwitched
                                      ? {
                                          scale: 0.72,
                                          x: d > 0 ? "38%" : "-38%",
                                          y: "4%",
                                          borderRadius: "10cqw",
                                          opacity: 0.4,
                                        }
                                      : {
                                          scale: 0.28,
                                          x: "0%",
                                          y: "-10%",
                                          borderRadius: "16cqw",
                                          opacity: 0.2,
                                        },
                                  center: {
                                    scale: 1,
                                    x: "0%",
                                    y: "0%",
                                    borderRadius: "0cqw",
                                    opacity: 1,
                                  },
                                  exit: (d: number) => ({
                                    scale: 0.72,
                                    x: d > 0 ? "-38%" : "38%",
                                    y: "-4%",
                                    borderRadius: "10cqw",
                                    opacity: 0,
                                  }),
                                }
                          }
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
                          className="absolute inset-0 overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.65)]"
                          style={{ zIndex: index + 1 }}
                        >
                          <AppScreen app={app} shot={current.kind === "phone" ? shot : 0} />

                          {/* iOS App Switcher card header shown briefly while card shrinks/expands */}
                          {!reduce && (
                            <motion.div
                              aria-hidden="true"
                              initial={{ opacity: 1 }}
                              animate={{ opacity: 0 }}
                              transition={{ duration: 0.25, delay: 0.45 }}
                              className="pointer-events-none absolute inset-x-[4cqw] top-[12.5cqw] z-20 flex items-center gap-[2cqw]"
                            >
                              <span
                                className="relative aspect-square w-[6cqw] overflow-hidden rounded-[1.5cqw] shadow-sm"
                                style={{ background: APP_ICONS[app.id]?.bg ?? app.accent }}
                              >
                                {APP_ICONS[app.id] && (
                                  <Image src={APP_ICONS[app.id].src} alt="" fill sizes="24px" className="object-cover scale-[1.06]" />
                                )}
                              </span>
                              <span className="rounded-full bg-black/75 px-[2.4cqw] py-[0.6cqw] text-[3.1cqw] font-medium text-white backdrop-blur">
                                {app.name}
                              </span>
                            </motion.div>
                          )}

                          {/* iOS App Launch Splash: real splash artwork when available, else accent-tinted app icon splash */}
                          {!reduce && (
                            <motion.div
                              aria-hidden="true"
                              initial={{ opacity: 1 }}
                              animate={{ opacity: 0 }}
                              transition={{ duration: 0.34, delay: 0.72, ease: EASE }}
                              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-[3.5cqw]"
                              style={{
                                background: APP_ICONS[app.id]?.splash
                                  ? (APP_ICONS[app.id].splashBg ?? "#5d4198")
                                  : app.screenTone === "light"
                                    ? `radial-gradient(95% 60% at 50% 35%, color-mix(in srgb, ${app.accent} 18%, transparent), transparent 72%), ${app.screenBg ?? "#ffffff"}`
                                    : `radial-gradient(95% 60% at 50% 35%, color-mix(in srgb, ${app.accent} 24%, transparent), transparent 72%), #0b0b0d`,
                                color: app.screenTone === "light" ? "#111113" : "#f5f5f7",
                              }}
                            >
                              {APP_ICONS[app.id]?.splash ? (
                                <>
                                  <Image src={APP_ICONS[app.id].splash!} alt="" fill sizes="400px" className="object-cover" priority />
                                  <div className="absolute inset-x-0 top-0 z-10 text-white">
                                    <StatusBar />
                                  </div>
                                </>
                              ) : (
                                <>
                                  <motion.div
                                    initial={{ scale: 0.78, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: 0.35, ease: EASE }}
                                    className="relative aspect-square w-[25cqw] overflow-hidden rounded-[22.5%] shadow-[0_12px_32px_rgba(0,0,0,0.22)]"
                                    style={{ background: APP_ICONS[app.id]?.bg ?? app.accent }}
                                  >
                                    {APP_ICONS[app.id] ? (
                                      <Image src={APP_ICONS[app.id].src} alt="" fill sizes="96px" className="object-cover scale-[1.06]" />
                                    ) : (
                                      <span className="flex h-full w-full items-center justify-center text-[8cqw] font-bold text-white">
                                        {app.name[0]}
                                      </span>
                                    )}
                                  </motion.div>
                                  <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: 0.06, ease: EASE }}
                                    className="flex flex-col items-center text-center"
                                  >
                                    <span
                                      className="mb-[1.8cqw] rounded-full px-[2.8cqw] py-[0.6cqw] text-[2.6cqw] font-semibold uppercase tracking-wider text-white"
                                      style={{ background: app.accent }}
                                    >
                                      Opening app
                                    </span>
                                    <div className="text-[5.5cqw] font-semibold tracking-tight">{app.name}</div>
                                    <div className="mt-[0.6cqw] text-[3.1cqw] opacity-60">{app.company}</div>
                                  </motion.div>
                                </>
                              )}
                            </motion.div>
                          )}

                          {/* Dynamic Island live pill: expands in-place at the Dynamic Island slot without covering the app bar */}
                          {!reduce && (
                            <motion.div
                              aria-hidden="true"
                              initial={{ opacity: 0, scaleX: 0.65 }}
                              animate={{ opacity: [0, 1, 1, 0], scaleX: [0.65, 1, 1, 0.65] }}
                              transition={{ duration: 1.5, delay: 0.78, times: [0, 0.14, 0.84, 1], ease: EASE }}
                              className="pointer-events-none absolute left-1/2 top-[1.15%] z-30 flex h-[5%] -translate-x-1/2 items-center gap-[1.6cqw] rounded-full bg-black px-[2.6cqw] text-white shadow-[0_6px_18px_rgba(0,0,0,0.4)] ring-1 ring-white/15"
                            >
                              <span
                                className="relative aspect-square w-[3.6cqw] shrink-0 overflow-hidden rounded-[0.9cqw]"
                                style={{ background: APP_ICONS[app.id]?.bg ?? app.accent }}
                              >
                                {APP_ICONS[app.id] && (
                                  <Image src={APP_ICONS[app.id].src} alt="" fill sizes="20px" className="object-cover scale-[1.06]" />
                                )}
                              </span>
                              <span className="whitespace-nowrap text-[2.7cqw] font-medium tracking-tight">{app.name}</span>
                              <span className="h-[1.4cqw] w-[1.4cqw] rounded-full" style={{ background: app.accent }} />
                            </motion.div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    )}
                  </div>
                }
              />
              {/* platform pills, for apps that run on more than one kind of device */}
              {stages.length > 1 && (
                <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-white/[0.07] p-1 backdrop-blur">
                  {stages.map((s, k) => (
                    <button
                      key={s.kind}
                      type="button"
                      // the pinned scene is aria-hidden; the platforms are listed for screen readers above
                      tabIndex={-1}
                      onClick={() => goToStage(k)}
                      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors sm:text-[13px] ${
                        k === stage ? "bg-white text-black" : "text-fg-2 hover:text-fg"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* features */}
            <div className="relative lg:min-h-[340px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.ul key={app.id} className="flex flex-wrap justify-center gap-2 lg:absolute lg:inset-x-0 lg:top-1/2 lg:-translate-y-1/2 lg:flex-col lg:gap-0">
                  {app.features.map((f, i) => (
                    <motion.li
                      key={f}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12, transition: { duration: 0.2 } }}
                      transition={{ duration: 0.55, delay: 0.1 + i * 0.07, ease: EASE }}
                      className={`rounded-full bg-white/[0.07] px-3 py-1 text-[12px] text-fg-2 lg:flex lg:items-center lg:gap-4 lg:rounded-none lg:border-b lg:border-line lg:bg-transparent lg:px-0 lg:py-4 lg:text-[17px] lg:text-fg ${i > 2 ? "max-lg:hidden" : ""}`}
                    >
                      <span className="hidden text-[13px] tabular-nums text-fg-3 lg:inline">{String(i + 1).padStart(2, "0")}</span>
                      {f}
                    </motion.li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
