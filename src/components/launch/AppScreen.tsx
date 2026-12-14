import Image from "next/image";
import type { AppShowcase } from "@/data/apps";

// What the phone shows for an app: its real screenshots if it has any
// (`shot` picks which one, the others cross-fade out), otherwise a drawn
// placeholder in the app's accent. Screenshots have their own status bar
// cropped off; a clean 9:41 bar is drawn above them instead. All sizes are
// in cqw (percent of the screen width) so it scales with the phone.
export function AppScreen({ app, shot = 0, priority = false }: { app: AppShowcase; shot?: number; priority?: boolean }) {
  // tablet screenshots are landscape: they go on the 3D tablet, and the
  // phone (and the no-WebGL fallback) keeps the drawn placeholder
  const shots = app.device === "tablet" ? [] : (app.screenshots ?? []);
  if (shots.length) {
    const current = Math.min(shot, shots.length - 1);
    const tone = app.shotTone?.[shots[current]] ?? app.screenTone;
    return (
      <div className="absolute inset-0 flex flex-col" style={{ background: app.screenBg ?? "#000", color: tone === "light" ? "#000" : "#f5f5f7" }}>
        <div className="h-[12cqw] shrink-0 transition-colors duration-500" style={{ background: app.shotBg?.[shots[current]] }}>
          <StatusBar />
        </div>
        <div className="relative min-h-0 flex-1">
          {shots.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt={i === current ? `${app.name} screenshot` : ""}
              fill
              sizes="(min-width: 1024px) 340px, 70vw"
              className="object-cover object-top transition-opacity duration-500"
              style={{ opacity: i === current ? 1 : 0 }}
              priority={priority && i === 0}
            />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="absolute inset-0 flex flex-col bg-[#0b0b0d] text-fg" style={{ ["--a" as string]: app.accent }}>
      <StatusBar />
      <div className="flex items-center justify-between px-[6cqw] pb-[3cqw] pt-[4.5cqw]">
        <span className="text-[6.5cqw] font-semibold tracking-tight">{app.name}</span>
        <span className="aspect-square w-[8cqw] rounded-full" style={{ background: app.accent, opacity: 0.85 }} />
      </div>
      <div className="relative min-h-0 flex-1 px-[5cqw] pb-[5cqw]">{BODIES[app.kind]()}</div>
      <div className="mx-auto mb-[2.5cqw] h-[1.2cqw] w-[34cqw] rounded-full bg-white/40" />
    </div>
  );
}

export function StatusBar() {
  return (
    <div className="flex items-center justify-between px-[8cqw] pt-[4.5cqw] text-[3.8cqw] font-semibold tracking-tight">
      <span className="tabular-nums">9:41</span>
      <span className="flex items-center gap-[1.5cqw]">
        <span className="flex items-end gap-[0.45cqw]">
          {[1.3, 1.9, 2.5, 3.1].map((h) => (
            <span key={h} className="w-[0.75cqw] rounded-[0.25cqw] bg-current" style={{ height: `${h}cqw` }} />
          ))}
        </span>
        <svg viewBox="0 0 16 12" className="w-[3.7cqw]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <path d="M1.5 4.2a9.5 9.5 0 0 1 13 0" />
          <path d="M4.2 7a5.8 5.8 0 0 1 7.6 0" />
          <circle cx="8" cy="10" r="1.1" fill="currentColor" stroke="none" />
        </svg>
        <span className="flex items-center gap-[0.35cqw]">
          <span className="h-[2.9cqw] w-[5.8cqw] rounded-[0.85cqw] border border-current/60 p-[0.35cqw]">
            <span className="block h-full w-[82%] rounded-[0.4cqw] bg-current" />
          </span>
          <span className="h-[1.2cqw] w-[0.45cqw] rounded-r-full bg-current/60" />
        </span>
      </span>
    </div>
  );
}

const bar = (w: string, extra = "") => <span className={`block h-[2.4cqw] rounded-full bg-white/15 ${extra}`} style={{ width: w }} />;

const BODIES: Record<AppShowcase["kind"], () => React.ReactNode> = {
  // menu tiles + order total
  pos: () => (
    <div className="flex h-full flex-col gap-[3cqw]">
      <div className="flex gap-[2cqw]">
        {["Mains", "Drinks", "Sides"].map((c, i) => (
          <span key={c} className="rounded-full px-[3cqw] py-[1.2cqw] text-[3.4cqw]" style={i === 0 ? { background: "var(--a)", color: "#fff" } : { background: "rgba(255,255,255,0.08)" }}>
            {c}
          </span>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-3 content-start gap-[2.4cqw]">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="flex aspect-square flex-col justify-end gap-[1cqw] rounded-[3cqw] bg-white/[0.06] p-[2cqw]">
            <span className="aspect-square w-[7cqw] rounded-[2cqw]" style={{ background: "var(--a)", opacity: 0.25 + ((i * 37) % 60) / 100 }} />
            {bar("80%")}
          </div>
        ))}
      </div>
      <div className="rounded-[4cqw] bg-white/[0.07] p-[3.5cqw]">
        <div className="mb-[2cqw] flex justify-between text-[3.6cqw] text-fg-2">
          <span>Table 12 · 4 items</span>
          <span className="blink-dot" style={{ color: "var(--a)" }}>● Synced</span>
        </div>
        <div className="rounded-[3cqw] py-[2.6cqw] text-center text-[4.4cqw] font-semibold text-white" style={{ background: "var(--a)" }}>
          Charge 24.50
        </div>
      </div>
    </div>
  ),
  // contactless payment
  pay: () => (
    <div className="flex h-full flex-col items-center justify-center gap-[9cqw] text-center">
      <span className="text-[4cqw] text-fg-2">Amount due</span>
      <span className="-mt-[7cqw] text-[15cqw] font-semibold tracking-tight">24.50</span>
      <span className="relative flex aspect-square w-[34cqw] items-center justify-center">
        {[0, 0.7, 1.4].map((d) => (
          <span key={d} className="nfc-ring absolute inset-0 rounded-full border-[0.8cqw]" style={{ borderColor: "var(--a)", animationDelay: `${d}s` }} />
        ))}
        <ContactlessIcon className="w-[16cqw]" />
      </span>
      <span className="text-[4.4cqw] font-medium">Hold card near the phone</span>
    </div>
  ),
  // preparing / ready order board
  display: () => (
    <div className="grid h-full grid-cols-2 gap-[3cqw]">
      {[
        { t: "Preparing", n: [214, 215, 217, 219, 220], c: "rgba(255,255,255,0.08)" },
        { t: "Ready", n: [209, 211, 213], c: "var(--a)" },
      ].map((col) => (
        <div key={col.t} className="flex flex-col gap-[2.4cqw] rounded-[4cqw] bg-white/[0.04] p-[3cqw]">
          <span className="text-[4cqw] font-semibold text-fg-2">{col.t}</span>
          {col.n.map((n) => (
            <span key={n} className="rounded-[2.6cqw] py-[2.4cqw] text-center text-[6.5cqw] font-bold tabular-nums" style={{ background: col.c, color: col.t === "Ready" ? "#000" : undefined }}>
              {n}
            </span>
          ))}
        </div>
      ))}
    </div>
  ),
  // list of cards
  list: () => (
    <div className="flex h-full flex-col gap-[3cqw]">
      <div className="rounded-[4cqw] bg-white/[0.07] px-[4cqw] py-[3cqw] text-[3.8cqw] text-fg-3">Search services</div>
      <div className="flex gap-[2.4cqw]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex aspect-square flex-1 items-center justify-center rounded-[3.5cqw]" style={{ background: "var(--a)", opacity: 0.3 + i * 0.15 }} />
        ))}
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-[3cqw] rounded-[4cqw] bg-white/[0.05] p-[3cqw]">
          <span className="aspect-square w-[11cqw] rounded-full" style={{ background: "var(--a)", opacity: 0.35 + (i % 3) * 0.2 }} />
          <span className="flex flex-1 flex-col gap-[1.6cqw]">
            {bar(`${70 - i * 6}%`, "bg-white/25")}
            {bar(`${45 + i * 5}%`)}
          </span>
        </div>
      ))}
    </div>
  ),
  // balance + chart
  dashboard: () => (
    <div className="flex h-full flex-col gap-[3.5cqw]">
      <div className="rounded-[5cqw] p-[5cqw]" style={{ background: "linear-gradient(135deg, var(--a), rgba(255,255,255,0.08))" }}>
        <span className="text-[3.6cqw] text-black/70">Portfolio</span>
        <div className="text-[10cqw] font-semibold tracking-tight text-black">12,480</div>
        <span className="text-[3.6cqw] font-semibold text-black/70">+2.4% today</span>
      </div>
      <svg viewBox="0 0 100 40" className="w-full" preserveAspectRatio="none">
        <path d="M0 32 L10 28 L20 30 L30 22 L40 24 L50 16 L60 19 L70 11 L80 14 L90 6 L100 8" fill="none" stroke="var(--a)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <path d="M0 32 L10 28 L20 30 L30 22 L40 24 L50 16 L60 19 L70 11 L80 14 L90 6 L100 8 V40 H0Z" fill="var(--a)" opacity="0.12" />
      </svg>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center justify-between rounded-[4cqw] bg-white/[0.05] p-[3.5cqw]">
          <span className="flex flex-1 flex-col gap-[1.6cqw]">
            {bar("55%", "bg-white/25")}
            {bar("35%")}
          </span>
          <span className="text-[4cqw] font-semibold" style={{ color: "var(--a)" }}>
            +{(1.2 + i * 0.7).toFixed(1)}%
          </span>
        </div>
      ))}
    </div>
  ),
  // map with a route and live bus
  map: () => (
    <div className="relative h-full overflow-hidden rounded-[5cqw] bg-[#14161a]">
      <svg viewBox="0 0 100 160" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        {[20, 50, 80].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="160" stroke="#24272d" strokeWidth="5" />
        ))}
        {[30, 70, 110, 140].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="100" y2={y} stroke="#24272d" strokeWidth="5" />
        ))}
        <path d="M20 150 V110 H50 V70 H80 V20" fill="none" stroke="var(--a)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="80" cy="20" r="3.5" fill="#fff" />
        <circle cx="50" cy="88" r="6" fill="var(--a)" opacity="0.3" className="blink-dot" />
        <circle cx="50" cy="88" r="3.2" fill="var(--a)" />
      </svg>
      <div className="absolute inset-x-[3cqw] bottom-[3cqw] rounded-[4cqw] bg-black/80 p-[4cqw] backdrop-blur">
        <div className="text-[3.6cqw] text-fg-2">Route 47 · 3 riders sharing</div>
        <div className="text-[6.5cqw] font-semibold">Arrives in 6 min</div>
      </div>
    </div>
  ),
};

export function ContactlessIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M8.5 7.5a7 7 0 0 1 0 9" />
      <path d="M12 5a11 11 0 0 1 0 14" />
      <path d="M15.5 2.5a15 15 0 0 1 0 19" />
      <path d="M5 10a3 3 0 0 1 0 4" />
    </svg>
  );
}
