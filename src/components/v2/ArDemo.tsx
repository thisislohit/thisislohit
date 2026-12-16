"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

const RED = "#ff453a";

// How Vizlearn's AR mode works, played by scroll: you look through the
// phone at a printed book, the page's marker is found, and 3D letter blocks
// rise off the page and spin. Everything is drawn here (no app assets).
export function ArDemo() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ok = false;
    try {
      const c = document.createElement("canvas");
      ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL support is only knowable in the browser
    setWebgl(ok);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useMotionValueEvent(p, "change", (v) => {
    const ph = v < 0.3 ? 0 : v < 0.42 ? 1 : 2;
    if (ph !== phase) setPhase(ph as 0 | 1 | 2);
  });

  // the camera view moves in, the scan line sweeps, the blocks rise
  const scan = useTransform(p, [0.1, 0.3], ["0%", "100%"]);
  const scanOpacity = useTransform(p, [0.08, 0.12, 0.3, 0.34], [0, 1, 1, 0]);
  const rise = useTransform(p, [0.38, 0.62], [0, 1]);
  const frameScale = useTransform(p, [0, 0.12], [1.08, 1]);
  const steps = ["Point at the page", "Marker found", "3D comes alive"];

  return (
    <section ref={ref} aria-labelledby="ar-title" className="relative h-[240vh]">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-4">
        <h3 id="ar-title" className="sr-only">
          AR mode: scan a printed book and its 3D models stand up on the page
        </h3>

        <div className="relative h-[min(76svh,720px)] w-full max-w-5xl">
          {webgl && !reduce ? (
            <Canvas
              frameloop={visible ? "always" : "never"}
              dpr={[1, 2]}
              camera={{ fov: 30, position: [0, 5.6, 6.2], near: 0.5, far: 60 }}
              gl={{ antialias: true, alpha: true }}
              style={{ position: "absolute", inset: 0 }}
              onCreated={({ camera }) => camera.lookAt(0, 0.45, 0)}
            >
              <ambientLight intensity={0.6} />
              <directionalLight position={[3, 8, 4]} intensity={1.4} />
              <directionalLight position={[-4, 3, -2]} intensity={0.4} color="#ffb4ae" />
              <Book />
              <Blocks rise={rise} />
              <ContactShadows position={[0, 0.02, 0]} scale={9} blur={2.4} far={4} opacity={0.5} resolution={256} frames={Infinity} />
            </Canvas>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-[15px] text-[#85858b]">3D blocks rise off the printed page.</div>
          )}

          {/* the phone you are looking through: its frame, with the world outside dimmed */}
          <motion.div
            aria-hidden="true"
            style={reduce ? undefined : { scale: frameScale }}
            className="pointer-events-none absolute left-1/2 top-1/2 aspect-[9/16] h-[96%] -translate-x-1/2 -translate-y-1/2 rounded-[44px] ring-[10px] ring-[#1c1c1f] shadow-[0_0_0_100vmax_rgba(0,0,0,0.62)] sm:aspect-[4/5]"
          >
            <span className="absolute left-1/2 top-3 h-[22px] w-[90px] -translate-x-1/2 rounded-full bg-black" />
            {/* reticle */}
            {["left-6 top-14 border-l-2 border-t-2", "right-6 top-14 border-r-2 border-t-2", "bottom-16 left-6 border-b-2 border-l-2", "bottom-16 right-6 border-b-2 border-r-2"].map((c) => (
              <span
                key={c}
                className={`absolute h-8 w-8 rounded-[6px] transition-colors duration-300 ${c}`}
                style={{ borderColor: phase === 0 ? "rgba(255,255,255,0.7)" : RED }}
              />
            ))}
            <motion.span style={reduce ? undefined : { top: scan, opacity: scanOpacity }} className="absolute inset-x-6 h-px bg-white/70" />
            <span className="absolute inset-x-0 bottom-5 flex justify-center">
              <span
                className="inline-flex items-center gap-2 rounded-[8px] bg-black/60 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md"
              >
                <span className="h-1.5 w-1.5 rounded-full transition-colors duration-300" style={{ background: phase === 0 ? "rgba(255,255,255,0.6)" : RED }} />
                {phase === 0 ? "Scanning page…" : phase === 1 ? "Marker found" : "Tracking · rotate to explore"}
              </span>
            </span>
          </motion.div>
        </div>

        <ol className="mt-6 flex flex-wrap justify-center gap-6">
          {steps.map((s, i) => (
            <li
              key={s}
              className={`font-[family-name:var(--font-mono)] text-[12px] transition-colors duration-300 ${i === phase ? "text-[#ededed]" : "text-[#85858b]"}`}
            >
              {i + 1}. {s}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function pageTexture(side: "left" | "right") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 680;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fbf7ee";
  x.fillRect(0, 0, 512, 680);
  // a soft shade toward the spine
  const g = side === "left" ? x.createLinearGradient(512, 0, 400, 0) : x.createLinearGradient(0, 0, 112, 0);
  g.addColorStop(0, "rgba(0,0,0,0.18)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 680);
  x.fillStyle = "#2b2b2e";
  if (side === "left") {
    x.font = "700 40px Georgia, serif";
    x.fillText("Alphabets", 56, 96);
    x.font = "500 26px Georgia, serif";
    x.fillStyle = "#6b6b70";
    x.fillText("& Phonics", 58, 134);
    x.fillStyle = "#c9c4b8";
    for (let i = 0; i < 12; i++) x.fillRect(56, 190 + i * 34, i % 4 === 3 ? 260 : 400, 10);
  } else {
    // the printed AR marker: a bold bordered card the camera can lock onto
    x.fillStyle = "#1d1d1f";
    x.fillRect(86, 90, 340, 340);
    x.fillStyle = "#fbf7ee";
    x.fillRect(116, 120, 280, 280);
    x.fillStyle = RED;
    x.font = "800 190px Georgia, serif";
    x.textAlign = "center";
    x.fillText("A", 256, 330);
    x.fillStyle = "#1d1d1f";
    [[126, 130], [356, 130], [126, 360]].forEach(([a, b]) => x.fillRect(a, b, 30, 30));
    x.fillStyle = "#6b6b70";
    x.font = "500 28px Georgia, serif";
    x.fillText("A is for Apple", 256, 500);
    x.fillStyle = "#c9c4b8";
    for (let i = 0; i < 3; i++) x.fillRect(96, 548 + i * 34, 320, 10);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// An open hardback lying on the table: cover board, page block, two pages
// tilted up a little from the spine.
function Book() {
  const [left, right] = useMemo(() => [pageTexture("left"), pageTexture("right")], []);
  useEffect(() => () => {
    left.dispose();
    right.dispose();
  }, [left, right]);
  const W = 2.5;
  const H = 3.3;
  return (
    // shifted so the marker page sits in the middle of the phone view
    <group position={[-1.25, 0, 0]}>
      <RoundedBox args={[W * 2 + 0.3, 0.08, H + 0.25]} radius={0.04} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#8e1b17" roughness={0.6} />
      </RoundedBox>
      {([-1, 1] as const).map((s) => (
        <group key={s} position={[0, 0.16, 0]} rotation={[0, 0, s * -0.05]}>
          <mesh position={[(s * W) / 2, 0, 0]}>
            <boxGeometry args={[W, 0.12, H]} />
            <meshStandardMaterial color="#efe9dc" roughness={0.9} />
          </mesh>
          <mesh position={[(s * W) / 2, 0.061, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[W, H]} />
            <meshStandardMaterial map={s < 0 ? left : right} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function letterTexture(letter: string, color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = color;
  x.fillRect(0, 0, 256, 256);
  x.fillStyle = "rgba(255,255,255,0.9)";
  x.beginPath();
  x.roundRect(22, 22, 212, 212, 26);
  x.fill();
  x.fillStyle = color;
  x.font = "800 170px Georgia, serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(letter, 128, 140);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const BLOCKS = [
  { l: "A", color: "#e0342b", x: 0, z: -0.35, y: 0.95, delay: 0 },
  { l: "B", color: "#f2a516", x: -0.68, z: 0.45, y: 0.5, delay: 0.15 },
  { l: "C", color: "#2f7bff", x: 0.68, z: 0.45, y: 0.5, delay: 0.3 },
];

// Toy letter blocks that grow out of the marker, bounce into place, then
// keep turning slowly while they float.
function Blocks({ rise }: { rise: MotionValue<number> }) {
  return (
    <>
      {BLOCKS.map((b) => (
        <Block key={b.l} {...b} rise={rise} />
      ))}
    </>
  );
}

function Block({ l, color, x, z, y, delay, rise }: (typeof BLOCKS)[number] & { rise: MotionValue<number> }) {
  const g = useRef<THREE.Group>(null);
  const tex = useMemo(() => letterTexture(l, color), [l, color]);
  useEffect(() => () => tex.dispose(), [tex]);
  const back = (t: number) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  useFrame((state) => {
    const m = g.current;
    if (!m) return;
    const t = Math.min(1, Math.max(0, (rise.get() - delay) / (1 - delay)));
    const e = t <= 0 ? 0 : back(t);
    const time = state.clock.elapsedTime;
    m.visible = t > 0.001;
    m.scale.setScalar(Math.max(0.0001, e) * 0.55);
    m.position.set(x, 0.3 + e * y + (t >= 1 ? Math.sin(time * 1.6 + x) * 0.06 : 0), z);
    m.rotation.set(0.25 * (1 - t), (1 - t) * 2.4 + (t >= 1 ? time * 0.4 : 0) + x, 0);
  });

  return (
    <group ref={g} visible={false}>
      <RoundedBox args={[1, 1, 1]} radius={0.08} smoothness={4}>
        <meshStandardMaterial map={tex} roughness={0.45} />
      </RoundedBox>
    </group>
  );
}
