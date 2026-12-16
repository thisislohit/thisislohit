"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { apps, companies, sideProject } from "@/data/apps";
import { Phone3D } from "./Phone3D";
import { StatusBar } from "./AppScreen";
import { scrollToApp, scrollToSection } from "./Journey";

const EASE = [0.16, 1, 0.3, 1] as const;

// Opening shot: the name, then a phone that rises from below the fold,
// tilts up to face you and fills the frame as you scroll.
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const textOpacity = useTransform(p, [0, 0.28], [1, 0]);
  const textY = useTransform(p, [0, 0.28], ["0%", "-30%"]);
  const textScale = useTransform(p, [0, 0.28], [1, 0.92]);
  // the phone rises from below the fold showing its back, then spins round
  // to face you; light sweeps across the frame as it turns
  const phoneY = useTransform(p, [0, 0.55], [-3.2, 0]);
  const phoneRotX = useTransform(p, [0, 0.55], [0.45, 0]);
  const phoneRotY = useTransform(p, [0, 0.55, 1], [-Math.PI + 0.45, 0, 0.18]);
  const phoneScale = useTransform(p, [0, 0.55, 1], [0.86, 1, 1.04]);
  const sweep = useTransform(p, [0, 1], [0.15, 0.85]);
  const glow = useTransform(p, [0.2, 0.6], [0, 1]);
  const captionOpacity = useTransform(p, [0.55, 0.75], [0, 1]);
  const captionY = useTransform(p, [0.55, 0.75], [30, 0]);

  const all = ALL;

  return (
    <section ref={ref} id="top" className="relative h-[230vh]">
      <div className="sticky top-0 flex h-svh flex-col items-center overflow-hidden pt-20 sm:pt-24">
        <motion.div
          style={reduce ? undefined : { opacity: textOpacity, y: textY, scale: textScale }}
          className="pointer-events-none relative z-10 flex flex-col items-center px-5 text-center"
        >
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
            className="text-[15px] font-medium text-fg-2 sm:text-[19px]"
          >
            Flutter Architect &amp; Mobile Engineer
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.1, ease: EASE }}
            className="mt-1.5 font-semibold leading-[0.98] tracking-[-0.04em]"
          >
            <span className="block text-[clamp(18px,3vw,34px)] font-medium tracking-[-0.02em] text-fg-2">
              Kuntamukkala
            </span>
            <span className="block text-[clamp(30px,7.8vw,104px)] tracking-[-0.045em]">
              Lohit Satya Sai<span className="text-link">.</span>
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
            className="mt-3 max-w-xl text-[19px] font-semibold leading-snug tracking-tight sm:text-[26px]"
          >
            Payments &amp; hospitality apps that have to work.
            <span className="text-fg-3"> No demos. No maybes.</span>
          </motion.p>
        </motion.div>

        {/* the phone */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.35, ease: EASE }}
          className="absolute inset-x-0 bottom-0 top-14 flex items-center justify-center"
        >
          <motion.div
            aria-hidden="true"
            style={{ opacity: reduce ? 1 : glow }}
            className="absolute h-[70svh] w-[70svh] max-w-[120vw] rounded-full bg-[radial-gradient(circle,rgba(0,113,227,0.38),transparent_62%)]"
          />
          <Phone3D
            className="h-full w-full"
            fill={0.84}
            screen={<HomeScreen />}
            y={reduce ? 0 : phoneY}
            rotateX={reduce ? 0 : phoneRotX}
            rotateY={reduce ? 0 : phoneRotY}
            scale={reduce ? 1 : phoneScale}
            sweep={reduce ? undefined : sweep}
            fallbackClassName="w-[min(62vw,36svh,330px)]"
          />
        </motion.div>

        <motion.p
          style={reduce ? undefined : { opacity: captionOpacity, y: captionY }}
          className="absolute inset-x-0 bottom-6 z-10 px-5 text-center text-[15px] font-medium text-fg-2 sm:bottom-10 sm:text-[17px]"
        >
          <span className="text-fg">{companies.length} companies</span> · <span className="text-fg">{all.length} apps</span> · Android, iOS &amp; Windows
        </motion.p>
      </div>
    </section>
  );
}

const ALL = [...apps, sideProject];

function HomeScreen() {
  return (
    <div
      className="absolute inset-0 flex flex-col text-white"
      style={{
        background: [
          "radial-gradient(90% 55% at 85% 15%, rgba(168, 36, 72, 0.55) 0%, transparent 62%)",
          "radial-gradient(85% 60% at 15% 32%, rgba(0, 113, 227, 0.62) 0%, transparent 60%)",
          "radial-gradient(95% 55% at 70% 78%, rgba(48, 36, 128, 0.58) 0%, transparent 65%)",
          "linear-gradient(165deg, #0b1024 0%, #070812 52%, #050508 100%)",
        ].join(", "),
      }}
    >
      {/* subtle Apple silk-glass depth fold */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[20%] top-[18%] h-[58%] w-[140%] -rotate-12 rounded-full opacity-35 blur-[18px]"
        style={{ background: "linear-gradient(90deg, transparent, rgba(78, 152, 255, 0.45) 38%, rgba(210, 74, 118, 0.42) 68%, transparent)" }}
      />

      <StatusBar />

      {/* 2x2 iOS Widgets row */}
      <div className="relative z-10 grid grid-cols-2 gap-[4cqw] px-[5.8cqw] pt-[4.5cqw]">
        {/* Left 2x2: Developer / Portfolio widget */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.65, ease: EASE }}
          className="flex aspect-square flex-col justify-between rounded-[6.2cqw] border border-white/[0.16] bg-white/[0.11] p-[4.2cqw] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_20px_rgba(0,0,0,0.28)] backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <span className="text-[2.9cqw] font-medium tracking-wide text-white/70">Built by</span>
            <span className="flex h-[5.2cqw] w-[5.2cqw] items-center justify-center rounded-full bg-[#0a84ff] text-[2.8cqw] font-bold">L</span>
          </div>
          <div>
            <div className="text-[2.5cqw] font-medium leading-tight text-white/65">Kuntamukkala</div>
            <div className="mt-[0.6cqw] text-[4.6cqw] font-semibold leading-tight tracking-tight">Lohit Satya Sai</div>
            <div className="mt-[1cqw] text-[2.7cqw] font-medium text-white/70">Flutter Architect</div>
          </div>
          <div className="flex items-center gap-[1.4cqw] text-[2.7cqw] font-medium text-white/80">
            <span className="h-[1.8cqw] w-[1.8cqw] rounded-full bg-[#30d158]" />
            <span>{ALL.length} apps shipped</span>
          </div>
        </motion.div>

        {/* Right 2x2: iOS Batteries-style Platforms ring widget */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.72, ease: EASE }}
          className="grid aspect-square grid-cols-2 grid-rows-2 gap-[2.4cqw] rounded-[6.2cqw] border border-white/[0.14] bg-[#12131a]/75 p-[3.6cqw] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_8px_20px_rgba(0,0,0,0.28)] backdrop-blur-xl"
        >
          {PLATFORM_RINGS.map((p) => (
            <div key={p.label} className="flex flex-col items-center justify-center gap-[0.8cqw]">
              <div className="relative flex aspect-square w-[12.2cqw] items-center justify-center">
                <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full -rotate-90">
                  <circle cx="18" cy="18" r="14.5" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3.2" />
                  <circle cx="18" cy="18" r="14.5" fill="none" stroke={p.color} strokeWidth="3.2" strokeLinecap="round" strokeDasharray={`${p.pct} 100`} />
                </svg>
                <span className="text-[3cqw] font-semibold tracking-tight text-white/90">{p.short}</span>
              </div>
              <span className="text-[2.4cqw] font-medium text-white/65">{p.label}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* 4-column iOS App Grid */}
      <div className="relative z-10 grid grid-cols-4 gap-x-[4.5cqw] gap-y-[4.2cqw] px-[5.8cqw] pt-[5.2cqw]">
        {IOS_APPS.map((item, i) => {
          const activate = item.onPress;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.78 + i * 0.04, ease: EASE }}
            >
              {activate ? (
                <button
                  type="button"
                  onClick={activate}
                  aria-label={`Open ${item.label}`}
                  className="pointer-events-auto group flex w-full cursor-pointer flex-col items-center gap-[1.3cqw] text-left focus-visible:outline-none"
                >
                  <span
                    className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[22.5%] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-[1.06] group-active:scale-90 group-focus-visible:ring-2 group-focus-visible:ring-white/80"
                    style={{ background: item.bg }}
                  >
                    {item.icon}
                  </span>
                  <span className="w-full truncate text-center text-[2.85cqw] font-normal tracking-tight text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                    {item.label}
                  </span>
                </button>
              ) : (
                <div className="flex flex-col items-center gap-[1.3cqw]">
                  <span
                    className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[22.5%] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(0,0,0,0.35)]"
                    style={{ background: item.bg }}
                  >
                    {item.icon}
                  </span>
                  <span className="w-full truncate text-center text-[2.85cqw] font-normal tracking-tight text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                    {item.label}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* iOS Search pill above Dock */}
      <div className="relative z-10 mt-auto flex justify-center pb-[3.8cqw]">
        <button
          type="button"
          onClick={() => scrollToSection("work-track")}
          aria-label="Browse all apps"
          className="pointer-events-auto flex cursor-pointer items-center gap-[1.4cqw] rounded-full border border-white/[0.12] bg-white/[0.14] px-[3.6cqw] py-[1.25cqw] text-[2.85cqw] font-medium text-white/85 backdrop-blur-md transition-transform duration-150 hover:bg-white/[0.2] active:scale-95"
        >
          <svg viewBox="0 0 16 16" className="w-[2.7cqw]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5L13.5 13.5" />
          </svg>
          Search
        </button>
      </div>

      {/* iOS Frosted Glass Dock */}
      <div className="relative z-10 mx-[4.4cqw] mb-[4.5cqw] flex justify-between rounded-[7.4cqw] border border-white/[0.15] bg-white/[0.16] px-[3.8cqw] py-[3cqw] shadow-[0_8px_24px_rgba(0,0,0,0.38)] backdrop-blur-2xl">
        {IOS_DOCK.map((d) => (
          <button
            key={d.label}
            type="button"
            onClick={d.onPress}
            aria-label={d.ariaLabel}
            className="pointer-events-auto flex aspect-square w-[16.2cqw] cursor-pointer items-center justify-center overflow-hidden rounded-[22.5%] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_4px_10px_rgba(0,0,0,0.3)] transition-transform duration-200 hover:scale-[1.06] active:scale-90"
            style={{ background: d.bg }}
          >
            {d.icon}
          </button>
        ))}
      </div>

      {/* iOS Home Indicator */}
      <span aria-hidden="true" className="pointer-events-none absolute bottom-[1.6cqw] left-1/2 h-[1.15cqw] w-[35cqw] -translate-x-1/2 rounded-full bg-white/85" />
    </div>
  );
}

const PLATFORM_RINGS = [
  { label: "Apple", short: "iOS", color: "#0a84ff", pct: 86 },
  { label: "Android", short: "AND", color: "#30d158", pct: 86 },
  { label: "POS", short: "WIN", color: "#ff9f0a", pct: 74 },
  { label: "Stripe", short: "PAY", color: "#bf5af2", pct: 82 },
];

const IOS_APPS: { label: string; bg: string; icon: React.ReactNode; onPress?: () => void }[] = [
  {
    label: "Grafterr POS",
    bg: "#f7f7f7",
    onPress: () => scrollToApp("grafterr-pos"),
    icon: <Image src="/apps/grafterr-pos/icon.png" alt="" fill sizes="80px" className="object-cover scale-[1.06]" />,
  },
  {
    label: "Grafterr GO!",
    bg: "#ffffff",
    onPress: () => scrollToApp("grafterr-go"),
    icon: <Image src="/apps/grafterr-go/icon.png" alt="" fill sizes="80px" className="object-cover scale-[1.04]" />,
  },
  {
    label: "Collection",
    bg: "#dfb44c",
    onPress: () => scrollToApp("collection-display"),
    icon: <Image src="/apps/collection-display/icon.png" alt="" fill sizes="80px" className="object-cover scale-[1.06]" />,
  },
  {
    label: "Driver",
    bg: "#85cbe0",
    onPress: () => scrollToApp("grafterr-driver"),
    icon: <Image src="/apps/grafterr-driver/icon.png" alt="" fill sizes="80px" className="object-cover scale-[1.06]" />,
  },
  {
    label: "Sevaki Partner",
    bg: "#ffffff",
    onPress: () => scrollToApp("sevaki"),
    icon: <Image src="/apps/sevaki/icon.png" alt="" fill sizes="80px" className="object-cover" />,
  },
  {
    label: "Earnivo",
    bg: "#f9f1ea",
    onPress: () => scrollToApp("earnivo"),
    icon: <Image src="/apps/earnivo/icon.png" alt="" fill sizes="80px" className="object-cover" />,
  },
  {
    label: "FinMkt",
    bg: "#004ea8",
    onPress: () => scrollToApp("finmkt"),
    icon: <Image src="/apps/finmkt/icon.png" alt="" fill sizes="80px" className="object-cover scale-[1.06]" />,
  },
  {
    label: "Bus Tracker",
    bg: "linear-gradient(155deg, #5e5ce6 0%, #2b2999 100%)",
    onPress: () => scrollToApp("bus-tracking"),
    icon: (
      <svg viewBox="0 0 24 24" className="w-[56%] text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="4" width="14" height="13" rx="3" />
        <path d="M5 11h14M8.5 14h.01M15.5 14h.01M7 17v2M17 17v2" />
      </svg>
    ),
  },
  {
    label: "Photos",
    bg: "#ffffff",
    icon: (
      <svg viewBox="0 0 24 24" className="w-[74%]">
        <ellipse cx="12" cy="6.5" rx="2.7" ry="4.3" fill="#ff9f0a" opacity="0.88" />
        <ellipse cx="17.5" cy="12" rx="4.3" ry="2.7" fill="#30d158" opacity="0.88" />
        <ellipse cx="12" cy="17.5" rx="2.7" ry="4.3" fill="#0a84ff" opacity="0.88" />
        <ellipse cx="6.5" cy="12" rx="4.3" ry="2.7" fill="#ff375f" opacity="0.88" />
        <ellipse cx="15.8" cy="8.2" rx="2.5" ry="4" transform="rotate(45 15.8 8.2)" fill="#ffd60a" opacity="0.82" />
        <ellipse cx="15.8" cy="15.8" rx="2.5" ry="4" transform="rotate(135 15.8 15.8)" fill="#64d2ff" opacity="0.82" />
        <ellipse cx="8.2" cy="15.8" rx="2.5" ry="4" transform="rotate(45 8.2 15.8)" fill="#bf5af2" opacity="0.82" />
        <ellipse cx="8.2" cy="8.2" rx="2.5" ry="4" transform="rotate(135 8.2 8.2)" fill="#ff6961" opacity="0.82" />
      </svg>
    ),
  },
  {
    label: "Camera",
    bg: "linear-gradient(180deg, #e5e5ea 0%, #aeaeb2 100%)",
    icon: (
      <svg viewBox="0 0 24 24" className="w-[62%] text-[#1c1c1e]" fill="currentColor">
        <path d="M9 5.5l1.3-1.5h3.4L15 5.5h3.2A2.3 2.3 0 0 1 20.5 7.8v9.4a2.3 2.3 0 0 1-2.3 2.3H5.8a2.3 2.3 0 0 1-2.3-2.3V7.8a2.3 2.3 0 0 1 2.3-2.3H9z" />
        <circle cx="12" cy="12.5" r="3.2" fill="#e5e5ea" />
        <circle cx="12" cy="12.5" r="2.1" fill="#1c1c1e" />
      </svg>
    ),
  },
  {
    label: "Notes",
    bg: "#ffffff",
    icon: (
      <div className="flex h-full w-full flex-col">
        <span className="h-[28%] w-full bg-gradient-to-b from-[#ffcc00] to-[#f5b400]" />
        <span className="flex-1 bg-white px-[15%] pt-[12%]">
          <span className="block h-[8%] w-full bg-[#e5e5ea]" />
          <span className="mt-[18%] block h-[8%] w-full bg-[#e5e5ea]" />
          <span className="mt-[18%] block h-[8%] w-[70%] bg-[#e5e5ea]" />
        </span>
      </div>
    ),
  },
  {
    label: "Settings",
    bg: "linear-gradient(180deg, #b8b8be 0%, #636366 100%)",
    onPress: () => scrollToSection("skills"),
    icon: (
      <svg viewBox="0 0 24 24" className="w-[64%] text-[#1c1c1e]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3.2" />
        <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M5.9 5.9l1.6 1.6M16.5 16.5l1.6 1.6M18.1 5.9l-1.6 1.6M7.5 16.5l-1.6 1.6" />
        <circle cx="12" cy="12" r="6.3" />
      </svg>
    ),
  },
];

const IOS_DOCK: { label: string; ariaLabel: string; bg: string; onPress: () => void; icon: React.ReactNode }[] = [
  {
    label: "Phone",
    ariaLabel: "Get in touch",
    bg: "linear-gradient(160deg, #52eb74 0%, #1ea83f 100%)",
    onPress: () => scrollToSection("contact"),
    icon: (
      <svg viewBox="0 0 24 24" className="w-[56%] text-white" fill="currentColor">
        <path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.12.37 2.33.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.27.2 2.48.57 3.6a1 1 0 0 1-.25 1.01L6.6 10.8z" />
      </svg>
    ),
  },
  {
    label: "Safari",
    ariaLabel: "Explore work",
    bg: "#ffffff",
    onPress: () => scrollToApp("grafterr-pos"),
    icon: (
      <svg viewBox="0 0 24 24" className="w-[82%]">
        <circle cx="12" cy="12" r="10.2" fill="#0a84ff" />
        <circle cx="12" cy="12" r="9" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" strokeDasharray="1 1.5" />
        <polygon points="15.8,8.2 13.2,13.2 10.8,10.8" fill="#ff3b30" />
        <polygon points="8.2,15.8 10.8,10.8 13.2,13.2" fill="#ffffff" />
      </svg>
    ),
  },
  {
    label: "Messages",
    ariaLabel: "Send a message",
    bg: "linear-gradient(160deg, #52eb74 0%, #1ea83f 100%)",
    onPress: () => scrollToSection("contact"),
    icon: (
      <svg viewBox="0 0 24 24" className="w-[58%] text-white" fill="currentColor">
        <path d="M12 4C7.03 4 3 7.36 3 11.5c0 2.04.98 3.9 2.57 5.25-.2 1.25-.78 2.4-1.57 3.25 1.8-.18 3.4-.84 4.58-1.66 1.07.3 2.22.46 3.42.46 4.97 0 9-3.36 9-7.5S16.97 4 12 4z" />
      </svg>
    ),
  },
  {
    label: "Mail",
    ariaLabel: "Contact via email",
    bg: "linear-gradient(160deg, #43b5ff 0%, #0066e6 100%)",
    onPress: () => scrollToSection("contact"),
    icon: (
      <svg viewBox="0 0 24 24" className="w-[58%] text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3.5" y="6" width="17" height="12" rx="2.2" fill="currentColor" stroke="none" />
        <path d="M4.5 7.2L12 13l7.5-5.8" stroke="#0066e6" strokeWidth="1.8" />
      </svg>
    ),
  },
];
