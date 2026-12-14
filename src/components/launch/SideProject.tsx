"use client";

import { useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { sideProject as app } from "@/data/apps";
import { Phone3D } from "./Phone3D";
import { StatusBar } from "./AppScreen";
import { Reveal } from "./Reveal";

const SHOT_LABELS = ["Welcome", "Modes", "Passenger", "Live GPS", "Waiting", "Shared Map"];

// The college project / first Flutter app (Android only): turns toward you
// on the 3D Android phone and steps through crisp vector recreations of the
// README screens so every label and map pin renders at full retina clarity.
export function SideProject() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [shot, setShot] = useState(0);
  const [manual, setManual] = useState(false);

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const { scrollYProgress: pass } = useScroll({ target: ref, offset: ["start 0.75", "end 0.25"] });

  useMotionValueEvent(pass, "change", (v) => {
    if (manual) return;
    const next = Math.min(SHOT_LABELS.length - 1, Math.max(0, Math.floor(v * SHOT_LABELS.length)));
    if (next !== shot) setShot(next);
  });

  // swings in from a three-quarter view as it scrolls into place (radians)
  const rotateY = useTransform(p, [0, 1], [0.9, -0.18]);
  const rotateZ = useTransform(p, [0, 1], [0.14, 0]);
  const sweep = useTransform(p, [0, 1], [0, 1]);

  return (
    <section ref={ref} id="side-project" aria-labelledby="side-title" className="mx-auto max-w-6xl px-6 py-28 sm:py-40">
      <div className="grid items-center gap-16 lg:grid-cols-2">
        <div className="flex flex-col items-center lg:order-2">
          <Phone3D
            device="android"
            className="h-[min(78svh,700px)] w-full"
            fill={0.92}
            screen={<BusTrackingScreen shot={shot} />}
            rotateY={reduce ? -0.18 : rotateY}
            rotateZ={reduce ? 0 : rotateZ}
            sweep={reduce ? undefined : sweep}
            fallbackClassName="w-[min(64vw,300px)]"
          />
          <div className="mt-4 flex flex-wrap justify-center gap-1.5 rounded-full bg-white/[0.06] p-1.5 ring-1 ring-line">
            {SHOT_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setManual(true);
                  setShot(i);
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                  i === shot ? "bg-white text-black" : "text-fg-2 hover:text-fg"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="text-center lg:text-left">
          <Reveal>
            <p className="text-[17px] font-semibold text-link">First Flutter app · College project · Android · Open source</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 id="side-title" className="mt-2 text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[56px]">
              {app.headline}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-lg text-[19px] leading-relaxed text-fg-2 lg:mx-0">
              <span className="font-semibold text-fg">{app.name}.</span> {app.summary}
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <ul className="mt-8 flex flex-wrap justify-center gap-2 lg:justify-start">
              {app.features.map((f) => (
                <li key={f} className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-[14px] text-fg-2">
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.2}>
            <a href={app.repoUrl} target="_blank" rel="noreferrer noopener" className="mt-8 inline-block text-[17px] text-link hover:underline">
              View the code on GitHub ↗
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// Crisp vector/DOM Android screens faithfully reproducing the 6 key views
// from github.com/thisislohit/bus-tracking-flutter (Welcome, Modes, Passenger,
// Live GPS, Waiting, Shared Map) at full display sharpness.
function BusTrackingScreen({ shot }: { shot: number }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex flex-col bg-[#fafafa] text-[#111318]">
      <div className="h-[11cqw] shrink-0 bg-white text-[#111318]">
        <StatusBar />
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {shot === 0 && <WelcomeView />}
        {shot === 1 && <ChooseModeView />}
        {shot === 2 && <ModeIntroView mode="passenger" />}
        {shot === 3 && <LiveMapView mode="passenger" />}
        {shot === 4 && <ModeIntroView mode="waiting" />}
        {shot === 5 && <LiveMapView mode="waiting" />}
      </div>
      {/* Android gesture navigation bar */}
      <div className="flex h-[5cqw] shrink-0 items-center justify-center bg-[#fafafa]">
        <span className="h-[1.1cqw] w-[32cqw] rounded-full bg-[#111318]/30" />
      </div>
    </div>
  );
}

function WelcomeView() {
  return (
    <div className="flex h-full flex-col justify-between px-[6cqw] pb-[5cqw] pt-[12cqw]">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {/* Crisp vector bus & city skyline matching the README welcome screen */}
        <svg viewBox="0 0 220 120" className="w-[82%]">
          <path d="M10 88V54h14v34zm18 0V42h18v46zm22 0V60h12v28zm16 0V36h22v52zm28 0V48h16v40zm22 0V58h14v30zm18 0V38h20v50zm24 0V50h18v38zm22 0V62h14v26z" fill="#e5ebf3" />
          <circle cx="154" cy="24" r="7" fill="#ff5a1f" />
          <ellipse cx="110" cy="92" rx="68" ry="3.5" fill="#e8edf3" />
          <rect x="46" y="48" width="124" height="40" rx="10" fill="#188cf0" />
          <path d="M148 48h12c7 0 10 5 10 12v10h-22V48z" fill="#bfe3ff" />
          {[54, 76, 98, 120].map((wx) => (
            <rect key={wx} x={wx} y="54" width="17" height="14" rx="2.5" fill="#cce9ff" />
          ))}
          <rect x="165" y="75" width="5" height="6" rx="1.5" fill="#ff6b00" />
          <circle cx="72" cy="88" r="9.5" fill="#2c313a" />
          <circle cx="72" cy="88" r="4.5" fill="#dce3ec" />
          <circle cx="144" cy="88" r="9.5" fill="#2c313a" />
          <circle cx="144" cy="88" r="4.5" fill="#dce3ec" />
        </svg>
        <div className="mt-[6cqw] text-[7.5cqw] font-bold leading-tight tracking-tight text-[#111318]">
          Welcome to
          <br />
          Bus Tracking
        </div>
        <p className="mt-[2.5cqw] text-[3.5cqw] text-[#666b75]">Crowd-sourced live transit location</p>
      </div>

      <div className="grid grid-cols-2 overflow-hidden rounded-[3.2cqw] border border-[#5f259f] shadow-[0_6px_18px_rgba(95,37,159,0.2)]">
        <div className="bg-white py-[3.8cqw] text-center text-[4cqw] font-semibold text-[#5f259f]">Register</div>
        <div className="bg-[#5f259f] py-[3.8cqw] text-center text-[4cqw] font-semibold text-white">Login</div>
      </div>
    </div>
  );
}

function ChooseModeView() {
  return (
    <div className="relative flex h-full flex-col bg-[#fafafa]">
      <div className="flex items-center justify-center bg-white py-[3.6cqw] shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
        <span className="text-[4.8cqw] font-bold text-[#5f259f]">Choose Your Mode</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-[5.5cqw] px-[10cqw]">
        {["Passenger Mode", "Waiting Mode"].map((label) => (
          <div
            key={label}
            className="w-full rounded-[3cqw] border border-[#5f259f]/15 bg-[#e6e6ea] py-[4.2cqw] text-center text-[4.2cqw] font-semibold text-[#5f259f] shadow-[0_8px_20px_rgba(95,37,159,0.22)]"
          >
            {label}
          </div>
        ))}
      </div>
      <span className="absolute bottom-[5cqw] right-[5cqw] flex aspect-square w-[13cqw] items-center justify-center rounded-full bg-[#5f259f] text-[5.5cqw] font-bold text-white shadow-[0_6px_16px_rgba(95,37,159,0.4)]">
        ?
      </span>
    </div>
  );
}

function ModeIntroView({ mode }: { mode: "passenger" | "waiting" }) {
  const isPassenger = mode === "passenger";
  return (
    <div className="flex h-full flex-col justify-between bg-[#fafafa] px-[7cqw] pb-[7cqw] pt-[5cqw]">
      <div>
        <div className="text-[6.8cqw] font-bold tracking-tight text-[#111318]">
          {isPassenger ? "Passenger Mode" : "Waiting Mode"}
        </div>
        <div className="mt-[10cqw] flex justify-center">
          {isPassenger ? (
            <svg viewBox="0 0 220 110" className="w-[88%]">
              <path d="M18 32c14-14 48-20 92-18 44 2 76 12 90 26 8 8 4 50-12 52H26c-12 0-18-46-8-60z" fill="#e6effc" />
              <rect x="26" y="42" width="168" height="48" rx="4" fill="none" stroke="#ff9f43" strokeWidth="2.5" />
              {[44, 78, 114, 148].map((x, idx) => (
                <g key={x}>
                  <rect x={x} y="48" width="24" height="24" rx="2" fill="#cde0fa" />
                  <circle cx={x + 12} cy="64" r="5" fill={idx % 2 === 0 ? "#2454a6" : "#ff6b35"} />
                  <rect x={x + 6} y="70" width="12" height="18" rx="4" fill={idx % 2 === 0 ? "#1b2b4b" : "#5f259f"} />
                </g>
              ))}
              <line x1="20" y1="92" x2="200" y2="92" stroke="#535c68" strokeWidth="2" />
            </svg>
          ) : (
            <svg viewBox="0 0 220 120" className="w-[84%]">
              <circle cx="110" cy="60" r="46" fill="#e8efff" />
              <rect x="74" y="54" width="106" height="44" rx="8" fill="#ff7847" />
              {[82, 108, 134].map((x) => (
                <rect key={x} x={x} y="60" width="20" height="16" rx="2" fill="#cfe2ff" />
              ))}
              <circle cx="96" cy="98" r="8" fill="#1f2937" />
              <circle cx="154" cy="98" r="8" fill="#1f2937" />
              <circle cx="58" cy="40" r="10" fill="#1d2440" />
              <path d="M44 102V64c0-9 7-15 16-15s16 6 16 15l12 10-4 6-10-6v28z" fill="#4f46e5" />
              <rect x="108" y="20" width="16" height="22" rx="8" fill="#5f259f" />
              <circle cx="116" cy="28" r="3.5" fill="#fff" />
            </svg>
          )}
        </div>
        <p className="mt-[8cqw] text-[3.8cqw] leading-[1.5] text-[#2c313a]">
          {isPassenger
            ? "The earliest passengers or the crew itself can enter the Passenger mode which will utilize their current location data fetched using GPS and provide it to the user under the Waiting mode."
            : "If there are multiple users in the passenger mode, this will apply mathematical calculations to get the average location of all the users and display it to the users in the Waiting mode."}
        </p>
      </div>

      <div className="flex flex-col items-center gap-[5cqw]">
        <div className="flex items-center gap-[2cqw]">
          <span className={`h-[1.8cqw] rounded-full ${isPassenger ? "w-[4cqw] bg-[#e5e7eb]" : "w-[6cqw] bg-[#5f259f]"}`} />
          <span className={`h-[1.8cqw] rounded-full ${isPassenger ? "w-[6cqw] bg-[#5f259f]" : "w-[4cqw] bg-[#e5e7eb]"}`} />
        </div>
        {!isPassenger && <div className="text-[4.6cqw] font-bold text-[#5f259f]">Get Started →</div>}
      </div>
    </div>
  );
}

function LiveMapView({ mode }: { mode: "passenger" | "waiting" }) {
  const isPassenger = mode === "passenger";
  return (
    <div className="relative flex h-full flex-col bg-[#f3f4f6]">
      {/* App bar */}
      <div className="relative z-10 flex items-center justify-between bg-white px-[5cqw] py-[3.2cqw] shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <span className="w-[5cqw]" />
        <span className="text-[4.8cqw] font-bold text-[#5f259f]">{isPassenger ? "Passenger Mode" : "Waiting Mode"}</span>
        <svg viewBox="0 0 24 24" className="w-[5.2cqw] text-[#111318]" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </div>

      {/* Crisp Google-Maps style live map */}
      <div className="relative flex-1 overflow-hidden bg-[#f2f3f5]">
        <svg viewBox="0 0 200 320" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="200" height="320" fill="#f0f2f5" />
          {/* blocks */}
          <rect x="20" y="25" width="48" height="58" rx="4" fill="#e6e9ee" />
          <rect x="115" y="18" width="58" height="68" rx="4" fill="#e6e9ee" />
          <rect x="122" y="40" width="38" height="44" rx="3" fill="#fdf6e2" stroke="#f6dfa8" strokeWidth="1" />
          <rect x="18" y="160" width="54" height="52" rx="4" fill="#e6e9ee" />
          <rect x="108" y="182" width="56" height="48" rx="4" fill="#e6e9ee" />
          <rect x="34" y="242" width="52" height="42" rx="4" fill="#e6e9ee" />
          {/* roads */}
          <path d="M-10 95 L210 132" stroke="#ffffff" strokeWidth="12" />
          <path d="M72 -10 L125 330" stroke="#ffffff" strokeWidth="13" />
          <path d="M-10 232 L210 204" stroke="#ffffff" strokeWidth="9" />
          <path d="M168 -10 L152 330" stroke="#ffffff" strokeWidth="7" />
          {/* averaged route / GPS radius */}
          <circle cx="100" cy="148" r="46" fill="rgba(59, 130, 246, 0.14)" stroke="rgba(59, 130, 246, 0.45)" strokeWidth="1.2" />
          {!isPassenger && (
            <>
              <circle cx="88" cy="136" r="3" fill="#2563eb" opacity="0.55" />
              <circle cx="114" cy="156" r="3" fill="#2563eb" opacity="0.55" />
            </>
          )}
          <circle cx="100" cy="156" r="3.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.2" />
          {/* red location pin */}
          <path d="M100 153c0 0-8-9.2-8-14.5a8 8 0 1 1 16 0c0 5.3-8 14.5-8 14.5z" fill="#dc2626" />
          <circle cx="100" cy="138.5" r="2.8" fill="#7f1d1d" />
        </svg>

        {/* map labels & controls */}
        <span className="absolute left-[4cqw] top-[3.5cqw] flex aspect-square w-[8.5cqw] items-center justify-center rounded-full bg-white text-[3.8cqw] shadow">
          <span className="text-[#dc2626]">▲</span>
        </span>
        <span className="absolute right-[3.5cqw] top-[3.5cqw] flex aspect-square w-[8.5cqw] items-center justify-center rounded-[1.5cqw] bg-white/95 text-[#4b5563] shadow">
          <svg viewBox="0 0 24 24" className="w-[55%]" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
        </span>

        <div className="absolute right-[48cqw] top-[38%] text-[2.9cqw] font-medium text-[#64748b]">Raja Apartments</div>
        <div className="absolute right-[8cqw] top-[24%] text-[2.9cqw] font-medium text-[#d97706]">City Bus Stop · Route 47</div>

        {/* zoom controls */}
        <div className="absolute bottom-[16cqw] right-[3.5cqw] flex flex-col overflow-hidden rounded-[1.4cqw] bg-white/95 text-[#374151] shadow">
          <span className="px-[2.6cqw] py-[1.4cqw] text-[4.5cqw] leading-none">+</span>
          <span className="h-[1px] bg-black/10" />
          <span className="px-[2.6cqw] py-[1.4cqw] text-[4.5cqw] leading-none">−</span>
        </div>

        {/* status badge */}
        <div className="absolute left-[3.5cqw] top-[15cqw] rounded-[2.4cqw] bg-white/95 px-[3cqw] py-[1.6cqw] shadow-sm">
          <div className="text-[2.6cqw] font-semibold text-[#5f259f]">
            {isPassenger ? "Broadcasting GPS" : "Averaged from 3 riders"}
          </div>
          <div className="text-[2.4cqw] text-[#6b7280]">{isPassenger ? "Realtime DB synced" : "Live location · Updated 2s ago"}</div>
        </div>
      </div>

      {/* Curved purple bottom navigation bar */}
      <div className="relative z-10 flex h-[12cqw] items-center justify-around bg-[#5f259f] px-[6cqw] text-white">
        <div className={`flex flex-col items-center ${isPassenger ? "-mt-[6cqw]" : ""}`}>
          <span className={`flex aspect-square items-center justify-center rounded-full ${isPassenger ? "w-[13cqw] bg-[#5f259f] ring-[1.4cqw] ring-[#fafafa] shadow-lg" : "w-[8cqw]"}`}>
            <svg viewBox="0 0 24 24" className="w-[5.5cqw]" fill="currentColor">
              <path d="M6 4h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2v1.5a1 1 0 0 1-2 0V18H8v1.5a1 1 0 0 1-2 0V18a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 4v5h12V8H6z" />
            </svg>
          </span>
        </div>
        <svg viewBox="0 0 24 24" className="w-[5.5cqw]" fill="currentColor">
          <path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z" />
        </svg>
        <div className={`flex flex-col items-center ${!isPassenger ? "-mt-[6cqw]" : ""}`}>
          <span className={`flex aspect-square items-center justify-center rounded-full ${!isPassenger ? "w-[13cqw] bg-[#5f259f] ring-[1.4cqw] ring-[#fafafa] shadow-lg" : "w-[8cqw]"}`}>
            <svg viewBox="0 0 24 24" className="w-[5.5cqw]" fill="currentColor">
              <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}
