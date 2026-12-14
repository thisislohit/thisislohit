"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { apps } from "@/data/apps";
import Image from "next/image";
import { Raleway } from "next/font/google";
import { PHONE_SIZE, Phone3D } from "./Phone3D";
import { StatusBar } from "./AppScreen";

const raleway = Raleway({ subsets: ["latin"], weight: ["500", "700", "800"], display: "swap" });

const go = apps.find((a) => a.id === "grafterr-go")!;

const RED = "#e64d3d";
const SHOT = (n: string) => `/apps/grafterr-go/${n}.jpg`;

// the end-to-end flow the phone plays as you scroll
const STEPS = ["Catalogue", "Checkout", "Charge", "Tap to Pay", "Approved", "Receipt"] as const;
// scroll progress where each step starts
const STEP_AT = [0, 0.17, 0.27, 0.38, 0.6, 0.74];
const stepAt = (v: number) => STEP_AT.reduce((k, at, i) => (v >= at ? i : k), 0);

// A feature close-up, scrubbed by scroll: Grafterr GO!'s real screens step
// from the home page through the catalogue to Charge, the phone shows the
// hold-to-pay sheet, a card taps the top of the phone (where the iPhone's
// NFC reader is), the app confirms the payment, and the thermal printer
// beside it prints the receipt (online or queued offline).
export function TapToPay() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const [step, setStep] = useState(0);
  const [tapped, setTapped] = useState(false);
  const [offline, setOffline] = useState(false);
  const [printStatus, setPrintStatus] = useState<"idle" | "printing" | "printed">("idle");
  const [printRun, setPrintRun] = useState(0);
  const autoPrintedRef = useRef(false);
  const printTimerRef = useRef<number | null>(null);

  const triggerPrint = useCallback(() => {
    setPrintStatus("printing");
    setPrintRun((n) => n + 1);
    if (printTimerRef.current) window.clearTimeout(printTimerRef.current);
    printTimerRef.current = window.setTimeout(() => {
      setPrintStatus("printed");
    }, 1250);
  }, []);

  useEffect(() => {
    return () => {
      if (printTimerRef.current) window.clearTimeout(printTimerRef.current);
    };
  }, []);

  useMotionValueEvent(p, "change", (v) => {
    const s = stepAt(v);
    if (s !== step) setStep(s);
    const t = v >= 0.51;
    if (t !== tapped) setTapped(t);
    if (v >= 0.76 && !autoPrintedRef.current) {
      autoPrintedRef.current = true;
      triggerPrint();
    }
  });

  const toggleOffline = () => {
    setOffline((prev) => !prev);
    if (step >= 4 || printRun > 0) triggerPrint();
  };

  const titleScale = useTransform(p, [0, 0.2], [1.1, 0.88]);
  const titleOpacity = useTransform(p, [0, 0.04, 0.1, 0.2], [0.3, 1, 1, 0]);
  const titleY = useTransform(p, [0.1, 0.2], ["0%", "-25%"]);

  // world units (the phone is 6.4 tall); it stays facing you through the
  // whole flow, then steps left to make room for the printer
  const phoneY = useTransform(p, [0.03, 0.2, 0.7, 0.8], [-7.5, 0, 0, 0.65]);
  const phoneX = useTransform(p, [0.7, 0.8], [0, -1.55]);
  const phoneScale = useTransform(p, [0.03, 0.2, 0.7, 0.8], [0.85, 1, 1, 0.86]);
  const phoneRotY = useTransform(p, [0.03, 0.2, 0.4, 0.46, 0.56, 0.7, 0.8], [0.5, -0.1, -0.06, 0.12, 0.12, 0.04, 0.14]);
  const phoneRotX = useTransform(p, [0.03, 0.2, 0.42, 0.48, 0.54, 0.6], [0.35, 0, 0, 0.14, 0.14, 0]);
  const spread = useTransform(p, [0.7, 0.8], [0, 1]);
  const sweep = useTransform(p, [0.03, 0.92], [0, 1]);

  // the customer's card: in from the right, held over the top of the
  // phone, then away (DOM, so it can sit in front of the live screen)
  const cardX = useTransform(p, [0.42, 0.49, 0.53, 0.58], ["120%", "6%", "6%", "130%"]);
  const cardY = useTransform(p, [0.42, 0.49, 0.5, 0.52, 0.55], ["10%", "0%", "-3%", "0%", "0%"]);
  const cardRot = useTransform(p, [0.42, 0.49, 0.53, 0.58], [24, -8, -8, 18]);
  const cardOpacity = useTransform(p, [0.42, 0.44, 0.56, 0.58], [0, 1, 1, 0]);

  const stepper = useTransform(p, [0.14, 0.2], [0, 1]);
  const caption = useTransform(p, [0.8, 0.9], [0, 1]);
  const captionY = useTransform(p, [0.8, 0.9], [22, 0]);

  const screen = <FlowScreen step={step} tapped={tapped} offline={offline} printStatus={printStatus} onPrint={triggerPrint} />;

  return (
    <section ref={ref} id="tap-to-pay" aria-labelledby="ttp-title" className="relative h-[460vh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.h2
          id="ttp-title"
          style={reduce ? undefined : { scale: titleScale, opacity: titleOpacity, y: titleY }}
          className="absolute inset-x-0 top-[15svh] px-5 text-center font-semibold leading-[0.95] tracking-[-0.045em]"
        >
          <span className="block text-[clamp(52px,12.5vw,172px)]">Tap to Pay.</span>
          <span className="mt-3 block text-[clamp(20px,3.2vw,42px)] tracking-[-0.025em] text-fg-3">
            Catalogue to receipt. End to end.
          </span>
        </motion.h2>

        <div className="absolute inset-0 top-24 bottom-24 sm:top-28 sm:bottom-28">
          <Phone3D
            className="h-full w-full"
            fill={0.68}
            screen={screen}
            x={reduce ? 0 : phoneX}
            y={reduce ? 0 : phoneY}
            scale={reduce ? 1 : phoneScale}
            rotateY={reduce ? 0 : phoneRotY}
            rotateX={reduce ? 0 : phoneRotX}
            spread={reduce ? 0 : spread}
            sweep={reduce ? undefined : sweep}
            fallbackClassName="w-[min(56vw,28svh,280px)]"
          >
            {!reduce && (
              <Printer3D
                enter={spread}
                baseY={phoneY}
                baseScale={phoneScale}
                offline={offline}
                printRun={printRun}
                printing={printStatus === "printing"}
              />
            )}
          </Phone3D>

          {!reduce && (
            // sized like the phone (fill 0.68 of this box's height), centred on it
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 [container-type:size]">
              <motion.div
                style={{ x: cardX, y: cardY, rotate: cardRot, opacity: cardOpacity }}
                className="absolute left-1/2 top-[14%] w-[min(36cqh,70cqw)] -translate-x-1/2"
              >
                <PayCard />
              </motion.div>
            </div>
          )}
        </div>

        <motion.ol
          aria-label="Payment flow"
          style={reduce ? undefined : { opacity: stepper }}
          className="absolute inset-x-0 top-[64px] z-10 mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-4 sm:top-[76px]"
        >
          {STEPS.map((label, i) => (
            <li key={label} className="flex items-center gap-1.5">
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors duration-300 sm:text-[12px] ${
                  i === step ? "bg-fg text-ink" : i < step ? "text-fg" : "text-fg-3"
                }`}
              >
                {label}
              </span>
              {i < STEPS.length - 1 && <span className={`h-px w-3 sm:w-5 ${i < step ? "bg-fg/60" : "bg-line"}`} />}
            </li>
          ))}
        </motion.ol>

        <motion.div
          style={reduce ? undefined : { opacity: caption, y: captionY }}
          className="absolute inset-x-0 bottom-4 z-10 mx-auto flex max-w-2xl flex-col items-center gap-2.5 px-4 text-center sm:bottom-7 sm:gap-3"
        >
          <p className="text-[13px] leading-snug text-fg-2 sm:text-[16px] sm:leading-relaxed">
            <span className="font-semibold text-fg">Full commerce flows, built end to end.</span> In {go.name} I built the catalogue, checkout, Tap to Pay on iPhone and
            receipt printing over Bluetooth, LAN or USB, with orders queued offline so service keeps moving.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={triggerPrint}
              className="cursor-pointer rounded-full bg-fg px-3 py-1 text-[11px] font-semibold text-ink transition hover:bg-white active:scale-95 sm:text-[12px]"
            >
              {printStatus === "printing" ? "Printing receipt…" : "Print receipt"}
            </button>
            <button
              type="button"
              aria-pressed={offline}
              onClick={toggleOffline}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition active:scale-95 sm:text-[12px] ${
                offline
                  ? "border-[#ff9f0a]/60 bg-[#ff9f0a]/15 text-[#ffb340]"
                  : "border-line bg-panel-2 text-fg hover:border-white/30"
              }`}
            >
              {offline ? "Offline queue: on" : "Simulate offline"}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// What the phone shows at each step: the app's real screenshots for the
// first three, then the hold-to-pay sheet and a payment-successful screen
// drawn in Grafterr GO!'s own style (white, #e64d3d red, Raleway).
function FlowScreen({
  step,
  tapped,
  offline,
  printStatus,
  onPrint,
}: {
  step: number;
  tapped: boolean;
  offline: boolean;
  printStatus: "idle" | "printing" | "printed";
  onPrint: () => void;
}) {
  const layer = (on: boolean) => `absolute inset-0 transition-opacity duration-500 ${on ? "opacity-100" : "pointer-events-none opacity-0"}`;
  const shots = [SHOT("home"), SHOT("checkout"), SHOT("charge")];
  return (
    <div className="absolute inset-0 bg-white text-black">
      {shots.map((src, i) => (
        <div key={src} aria-hidden={step !== i} className={`${layer(step === i)} flex flex-col`} style={{ background: i === 0 ? "#f9f9f9" : "#fff" }}>
          <div className="h-[12cqw] shrink-0">
            <StatusBar />
          </div>
          {/* the screenshot's own aspect, so overlays line up with it */}
          <div className="relative aspect-[780/1594] w-full shrink-0">
            <Image src={src} alt={step === i ? `${go.name} ${["home", "catalogue", "charge"][i]} screen` : ""} fill sizes="340px" className="object-cover" />
            {i === 2 && (
              // a tap on "Tap to Pay on iPhone"
              <span className="absolute left-[74%] top-[87%] -translate-x-1/2 -translate-y-1/2">
                <span className="nfc-ring absolute -inset-[5cqw] rounded-full border-[0.8cqw]" style={{ borderColor: RED }} />
                <span className="block h-[9cqw] w-[9cqw] rounded-full" style={{ background: `${RED}55` }} />
              </span>
            )}
          </div>
        </div>
      ))}

      <div aria-hidden={step !== 3} className={`${layer(step === 3)} flex flex-col bg-black text-white`}>
        <HoldToPay tapped={tapped} />
      </div>

      <div aria-hidden={step < 4} className={`${layer(step >= 4)} flex flex-col`} style={{ fontFamily: raleway.style.fontFamily }}>
        <Success offline={offline} printStatus={printStatus} onPrint={onPrint} live={step >= 4} />
      </div>
    </div>
  );
}

// The system hold-to-pay sheet, drawn generically (no Apple artwork): the
// reader is at the top of the phone, so the prompt points there.
function HoldToPay({ tapped }: { tapped: boolean }) {
  return (
    <>
      <StatusBar />
      <div className="flex flex-col items-center px-[6cqw] pt-[5cqw] text-center">
        <span className="relative flex h-[24cqw] w-[24cqw] items-center justify-center">
          {!tapped &&
            [0, 0.7, 1.4].map((d) => (
              <span key={d} className="nfc-ring absolute inset-0 rounded-full border-[0.6cqw] border-white/50" style={{ animationDelay: `${d}s` }} />
            ))}
          <span
            className={`flex h-[17cqw] w-[17cqw] items-center justify-center rounded-full transition-colors duration-300 ${tapped ? "bg-[#0a84ff]" : "bg-white/10"}`}
          >
            {tapped ? (
              <svg viewBox="0 0 24 24" className="w-[55%]" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-[55%] -rotate-90" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                <path d="M8.5 7.5a6.5 6.5 0 0 1 0 9" />
                <path d="M12 5a10 10 0 0 1 0 14" />
                <path d="M15.5 2.5a13.5 13.5 0 0 1 0 19" />
              </svg>
            )}
          </span>
        </span>
        <span className="mt-[4cqw] text-[6.4cqw] font-semibold leading-tight">{tapped ? "Done" : "Hold Here to Pay"}</span>
        <span className="mt-[1.5cqw] text-[3.6cqw] text-white/55">{tapped ? "Payment approved" : "Hold the card near the top of the phone"}</span>
      </div>
      <div className="mt-auto flex flex-col items-center gap-[1.5cqw] px-[6cqw] pb-[14cqw] text-center">
        <span className="text-[3.8cqw] text-white/60">Grafterr Café</span>
        <span className="text-[13cqw] font-semibold leading-none tracking-tight tabular-nums">£6.99</span>
        <span className="mt-[2cqw] flex gap-[2cqw]">
          {["Contactless", "Debit", "Credit", "Wallet"].map((c) => (
            <span key={c} className="rounded-[1.4cqw] border border-white/20 px-[2cqw] py-[0.8cqw] text-[2.6cqw] text-white/60">
              {c}
            </span>
          ))}
        </span>
        <span className={`mt-[6cqw] text-[4cqw] font-medium transition-opacity ${tapped ? "opacity-0" : "text-[#0a84ff]"}`}>Cancel</span>
      </div>
    </>
  );
}

// Payment successful, in Grafterr GO!'s design: red accents, white cards,
// the order line, receipt actions and the app's bottom tab bar.
function Success({
  offline,
  printStatus,
  onPrint,
  live,
}: {
  offline: boolean;
  printStatus: "idle" | "printing" | "printed";
  onPrint: () => void;
  live: boolean;
}) {
  return (
    <div className="flex h-full flex-col bg-white text-[#1d1d1f]">
      <StatusBar />
      <div className="relative flex items-center justify-center pb-[3cqw] pt-[4cqw] shadow-[0_1px_0_rgba(0,0,0,0.06)]">
        <span className="text-[4.4cqw] font-bold">Payment</span>
      </div>

      <div className="flex flex-1 flex-col items-center px-[5cqw] pt-[6cqw] text-center">
        <span className="relative flex h-[22cqw] w-[22cqw] items-center justify-center">
          <span className="absolute inset-0 rounded-full" style={{ background: `${RED}1f` }} />
          <span className="flex h-[15cqw] w-[15cqw] items-center justify-center rounded-full" style={{ background: RED }}>
            <svg viewBox="0 0 24 24" className="w-[55%]" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
        </span>
        <span className="mt-[4cqw] text-[5.6cqw] font-extrabold">Payment successful</span>
        <span className="mt-[1cqw] text-[12cqw] font-extrabold leading-none tabular-nums" style={{ color: RED }}>
          £6.99
        </span>
        <span className="mt-[1.5cqw] text-[3.2cqw] font-medium text-[#6e6e73]">Tap to Pay · Card •••• 4242</span>

        <div className="mt-[5cqw] w-full rounded-[3.5cqw] bg-white p-[3.5cqw] text-left text-[3.2cqw] shadow-[0_0.6cqw_3cqw_rgba(0,0,0,0.10)]">
          <div className="flex justify-between font-bold">
            <span>Order TA1042</span>
            <span className={offline ? "text-[#c46a00]" : "text-[#1f9d55]"}>{offline ? "Queued offline" : "Synced"}</span>
          </div>
          <div className="mt-[2cqw] flex justify-between">
            <span>1 × Veg Wrap</span>
            <span className="tabular-nums">£6.99</span>
          </div>
          <div className="mt-[1cqw] flex justify-between text-[#6e6e73]">
            <span>VAT included</span>
            <span className="tabular-nums">£1.17</span>
          </div>
          <div className="mt-[2cqw] flex justify-between border-t border-black/10 pt-[2cqw] font-bold">
            <span>Total paid</span>
            <span className="tabular-nums">£6.99</span>
          </div>
        </div>

        <button
          type="button"
          tabIndex={live ? 0 : -1}
          onClick={onPrint}
          className="pointer-events-auto mt-[5cqw] flex w-full cursor-pointer items-center justify-center gap-[2cqw] rounded-[2.4cqw] py-[3.2cqw] text-[3.6cqw] font-bold text-white active:scale-95"
          style={{ background: RED }}
        >
          <svg viewBox="0 0 24 24" className="h-[4.2cqw] w-[4.2cqw]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9V3h12v6" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="7" />
          </svg>
          {printStatus === "printing" ? "Printing…" : printStatus === "printed" ? "Reprint receipt" : "Print receipt"}
        </button>
        <span className="mt-[2cqw] w-full rounded-[2.4cqw] border py-[2.8cqw] text-[3.6cqw] font-bold" style={{ borderColor: RED, color: RED }}>
          Email receipt
        </span>
        <span className="mt-[2.5cqw] text-[3.2cqw] font-bold" style={{ color: RED }}>
          New sale
        </span>
      </div>

      <div className="flex justify-around border-t border-black/5 pb-[5cqw] pt-[2.5cqw] text-[2.8cqw] font-semibold">
        {["Home", "Checkout", "Activity"].map((t) => (
          <span key={t} className="flex flex-col items-center gap-[0.8cqw]" style={{ color: t === "Checkout" ? RED : "#6e6e73" }}>
            <span className="h-[4.4cqw] w-[4.4cqw] rounded-[1cqw] border-[0.5cqw] border-current" />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

// The customer's contactless card, in CSS so it can pass in front of the
// phone's live screen. Generic: no network logo.
function PayCard() {
  return (
    <div
      className="relative aspect-[85.6/54] w-full overflow-hidden rounded-[6%/9.5%] text-white shadow-[0_30px_60px_-12px_rgba(0,0,0,0.75),0_10px_20px_-8px_rgba(0,0,0,0.6)]"
      style={{ background: "linear-gradient(135deg, #2b2f3a 0%, #12151c 55%, #1d2430 100%)" }}
    >
      <span className="absolute inset-0" style={{ background: "linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.14) 45%, transparent 60%)" }} />
      <span
        className="absolute left-[9%] top-[36%] aspect-[1.3] w-[15%] rounded-[18%]"
        style={{ background: "linear-gradient(135deg, #f0d48a, #b8913f 60%, #e6c877)" }}
      />
      <svg viewBox="0 0 24 24" className="absolute left-[28%] top-[38%] w-[9%]" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinecap="round">
        <path d="M8.5 7.5a6.5 6.5 0 0 1 0 9" />
        <path d="M12 5a10 10 0 0 1 0 14" />
        <path d="M15.5 2.5a13.5 13.5 0 0 1 0 19" />
      </svg>
      <span className="absolute bottom-[12%] left-[9%] font-mono text-[clamp(9px,1.6cqh,15px)] tracking-[0.18em] text-white/85">•••• 4242</span>
      <span className="absolute right-[8%] top-[11%] text-[clamp(8px,1.4cqh,13px)] font-semibold tracking-wide text-white/70">DEBIT</span>
    </div>
  );
}

const PRINTER = { W: 2.32, H: 1.78, D: 2.18, RW: 1.56, RH: 2.38, SEGS: 18 };

function buildReceiptTexture(offline: boolean): THREE.CanvasTexture {
  const cw = 512;
  const ch = 780;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, cw, ch);

  // warm thermal paper sheet with crisp serrated tear edges at top & bottom
  const toothW = 16;
  const toothH = 12;
  ctx.beginPath();
  ctx.moveTo(0, toothH);
  for (let x = 0; x < cw; x += toothW) {
    ctx.lineTo(x + toothW * 0.5, 0);
    ctx.lineTo(x + toothW, toothH);
  }
  ctx.lineTo(cw, ch - toothH);
  for (let x = cw; x > 0; x -= toothW) {
    ctx.lineTo(x - toothW * 0.5, ch);
    ctx.lineTo(x - toothW, ch - toothH);
  }
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, 0, 0, ch);
  grad.addColorStop(0, "#fdfbf5");
  grad.addColorStop(1, "#f2eee2");
  ctx.fillStyle = grad;
  ctx.fill();

  const pad = 38;
  ctx.fillStyle = "#161618";
  ctx.textAlign = "center";
  ctx.font = "700 32px Inter, system-ui, sans-serif";
  ctx.fillText("GRAFTERR GO!", cw / 2, 74);

  ctx.font = "500 18px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#48484c";
  ctx.fillText("GRAFTERR CAFÉ · DEMO STORE", cw / 2, 106);

  const dash = (y: number) => {
    ctx.strokeStyle = "#9c9aa0";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(cw - pad, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  dash(134);

  const row = (y: number, left: string, right: string, bold = false, size = 21) => {
    ctx.font = `${bold ? 700 : 500} ${size}px ui-monospace, SFMono-Regular, monospace`;
    ctx.fillStyle = bold ? "#111113" : "#2c2c30";
    ctx.textAlign = "left";
    ctx.fillText(left, pad, y);
    ctx.textAlign = "right";
    ctx.fillText(right, cw - pad, y);
  };

  row(178, "ORDER TA1042", "APPROVED", true, 22);
  row(214, "TAP TO PAY", "CARD •••• 4242", false, 18);
  row(246, "PRINTED VIA", "LAN / BT / USB", false, 18);

  dash(278);

  row(322, "1x Veg Wrap", "6.99");
  row(358, "Subtotal", "6.99");
  row(394, "VAT (20%) incl.", "1.17");

  dash(426);

  row(474, "TOTAL PAID", "£6.99", true, 28);

  // Sync / Offline status stamp
  ctx.fillStyle = offline ? "#fff4e5" : "#eafaf0";
  ctx.strokeStyle = offline ? "#d97706" : "#15803d";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(pad, 508, cw - pad * 2, 78, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = offline ? "#9a3412" : "#166534";
  ctx.font = "700 20px Inter, system-ui, sans-serif";
  ctx.fillText(offline ? "OFFLINE · QUEUED FOR SYNC" : "ONLINE · CLOUD SYNCED", cw / 2, 542);
  ctx.font = "500 15px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(offline ? "Printed via local ESC/POS bridge" : "Receipt archived in Hive & Firebase", cw / 2, 568);

  // thermal barcode bars
  const bx0 = pad + 18;
  const bw = cw - (pad + 18) * 2;
  ctx.fillStyle = "#161618";
  let bx = bx0;
  let step = 0;
  while (bx < bx0 + bw - 6) {
    const wBar = ((step * 7 + 3) % 5) + 2;
    const gap = ((step * 11 + 2) % 4) + 3;
    ctx.fillRect(bx, 622, wBar, 66);
    bx += wBar + gap;
    step++;
  }

  ctx.font = "500 16px ui-monospace, SFMono-Regular, monospace";
  ctx.fillStyle = "#52525b";
  ctx.fillText("Thank you for visiting", cw / 2, 728);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Compact 80mm thermal receipt printer resting beside the phone, feeding an
// animated printed receipt out of its milled cutter slot on scroll or click.
function Printer3D({
  enter,
  baseY,
  baseScale,
  offline,
  printRun,
  printing,
}: {
  enter: MotionValue<number>;
  baseY: MotionValue<number>;
  baseScale: MotionValue<number>;
  offline: boolean;
  printRun: number;
  printing: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const paperMesh = useRef<THREE.Mesh>(null);
  const activityLed = useRef<THREE.MeshBasicMaterial>(null);
  const progressRef = useRef(0);
  const lastRunRef = useRef(0);

  // reset feed animation whenever a new print run is triggered
  useEffect(() => {
    if (printRun !== lastRunRef.current) {
      lastRunRef.current = printRun;
      progressRef.current = 0;
    }
  }, [printRun]);

  const { bodyGeo, lidGeo, slotTrimGeo, paperGeo } = useMemo(() => {
    const { W, H, D, RW, RH, SEGS } = PRINTER;
    const r = 0.22;
    const shape = new THREE.Shape();
    shape.moveTo(-W / 2 + r, -H / 2);
    shape.lineTo(W / 2 - r, -H / 2);
    shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r);
    shape.lineTo(W / 2, H / 2 - r);
    shape.quadraticCurveTo(W / 2, H / 2, W / 2 - r, H / 2);
    shape.lineTo(-W / 2 + r, H / 2);
    shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r);
    shape.lineTo(-W / 2, -H / 2 + r);
    shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);

    const body = new THREE.ExtrudeGeometry(shape, {
      depth: D - 0.16,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 4,
      curveSegments: 20,
    });
    body.center();

    const lid = new THREE.BoxGeometry(W - 0.24, 0.08, D - 0.36);
    const slotTrim = new THREE.BoxGeometry(RW + 0.18, 0.05, 0.16);
    const paper = new THREE.PlaneGeometry(RW, RH, 1, SEGS);

    return { bodyGeo: body, lidGeo: lid, slotTrimGeo: slotTrim, paperGeo: paper };
  }, []);

  const receiptTex = useMemo(() => buildReceiptTexture(offline), [offline]);

  useEffect(() => {
    return () => receiptTex.dispose();
  }, [receiptTex]);

  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    const e = enter.get();
    g.visible = e > 0.02;

    const k = 1 - Math.exp(-dt * 9);
    const s = baseScale.get();
    const targetScale = s * (0.72 + 0.28 * e);
    const targetX = 1.72 + (1 - e) * 3.8;
    const targetY = baseY.get() - PHONE_SIZE.H * 0.26 * s + (1 - e) * -2.2;

    g.scale.setScalar(g.scale.x + (targetScale - g.scale.x) * k);
    g.position.x += (targetX - g.position.x) * k;
    g.position.y += (targetY - g.position.y) * k;
    g.rotation.y = -0.3 + (1 - e) * 0.45;
    g.rotation.x = 0.08;

    // animate progressive upward paper feed without stretching text
    if (printRun > 0 && progressRef.current < 1) {
      progressRef.current = Math.min(1, progressRef.current + dt / 1.1);
    }
    const pFeed = 1 - Math.pow(1 - progressRef.current, 2.2);

    const mesh = paperMesh.current;
    if (mesh) {
      mesh.visible = pFeed > 0.01;
      const geo = mesh.geometry;
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      const { RW, RH, SEGS } = PRINTER;
      const exposed = 0.05 + pFeed * (RH - 0.05);

      for (let r = 0; r <= SEGS; r++) {
        const t = r / SEGS; // 0 = emerging bottom at cutter, 1 = top tear edge
        const sArc = t * exposed;
        const yVal = sArc * Math.cos(sArc * 0.14);
        const zVal = sArc * sArc * 0.095;
        const vCoord = 1 - (exposed - sArc) / RH;

        for (let c = 0; c <= 1; c++) {
          const idx = r * 2 + c;
          const xVal = (c - 0.5) * RW;
          pos.setXYZ(idx, xVal, yVal, zVal);
          uv.setXY(idx, c, vCoord);
        }
      }
      pos.needsUpdate = true;
      uv.needsUpdate = true;
      geo.computeVertexNormals();
    }

    if (activityLed.current) {
      const pulse = printing ? 0.55 + 0.45 * Math.sin(state.clock.elapsedTime * 16) : 1;
      activityLed.current.color.set(printing ? "#30d158" : offline ? "#ff9f0a" : "#2997ff").multiplyScalar(pulse);
    }
  });

  const { W, H, D, RW } = PRINTER;

  return (
    <group ref={root} position={[5.5, -3.5, 0.2]} visible={false}>
      {/* anodized dark charcoal chassis */}
      <mesh geometry={bodyGeo}>
        <meshPhysicalMaterial color="#1a1b1f" metalness={0.42} roughness={0.44} clearcoat={0.25} clearcoatRoughness={0.5} />
      </mesh>

      {/* smoked top paper compartment cover */}
      <mesh geometry={lidGeo} position={[0, H / 2 + 0.03, 0.08]}>
        <meshPhysicalMaterial color="#0e0f12" metalness={0.2} roughness={0.18} clearcoat={0.9} clearcoatRoughness={0.08} />
      </mesh>

      {/* brushed aluminum cutter lip & dark paper exit slot */}
      <mesh geometry={slotTrimGeo} position={[0, H / 2 + 0.05, -0.35]}>
        <meshStandardMaterial color="#8f9299" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, H / 2 + 0.072, -0.35]}>
        <boxGeometry args={[RW + 0.06, 0.015, 0.07]} />
        <meshBasicMaterial color="#050507" />
      </mesh>

      {/* front seam line & status bezel */}
      <mesh position={[0, H / 2 - 0.24, D / 2 + 0.01]}>
        <boxGeometry args={[W - 0.16, 0.016, 0.01]} />
        <meshBasicMaterial color="#0b0b0d" />
      </mesh>

      {/* power + connection LEDs on front fascia */}
      <mesh position={[-0.68, H / 2 - 0.14, D / 2 + 0.015]}>
        <circleGeometry args={[0.045, 20]} />
        <meshBasicMaterial color="#30d158" />
      </mesh>
      <mesh position={[-0.48, H / 2 - 0.14, D / 2 + 0.015]}>
        <circleGeometry args={[0.045, 20]} />
        <meshBasicMaterial ref={activityLed} color="#2997ff" />
      </mesh>

      {/* feed button */}
      <mesh position={[0.66, H / 2 - 0.14, D / 2 + 0.014]}>
        <circleGeometry args={[0.075, 24]} />
        <meshStandardMaterial color="#2c2d34" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* side ESC/POS LAN & USB-C port plate */}
      <mesh position={[W / 2 + 0.01, -0.45, -0.25]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.75, 0.26]} />
        <meshStandardMaterial color="#2a2b30" metalness={0.75} roughness={0.35} />
      </mesh>

      {/* rubber base pads */}
      {[-0.82, 0.82].map((fx) =>
        [-0.78, 0.78].map((fz) => (
          <mesh key={`${fx}-${fz}`} position={[fx, -H / 2 - 0.04, fz]}>
            <cylinderGeometry args={[0.14, 0.14, 0.06, 16]} />
            <meshStandardMaterial color="#0b0b0d" roughness={0.9} />
          </mesh>
        )),
      )}

      {/* animated emerging thermal receipt */}
      <mesh ref={paperMesh} geometry={paperGeo} position={[0, H / 2 + 0.065, -0.35]} visible={false}>
        <meshPhysicalMaterial
          map={receiptTex}
          transparent
          alphaTest={0.4}
          roughness={0.82}
          metalness={0.02}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
