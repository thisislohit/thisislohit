"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { Phone } from "./Phone";

// Real-time 3D device mockups, lit by a soft studio whose light strip can
// sweep across the metal:
//
// - an iPhone 18 Pro in burgundy: bead-blasted anodised aluminium unibody with
//   flush antenna breaks, a sculpted full-width camera bar across the top of
//   the back housing three multi-element sapphire-coated lenses, True Tone
//   Fresnel flash, LiDAR optical window and mic pinhole, a recessed frosted
//   matte glass panel inset below it, and a Dynamic Island on the front. Its
//   screen is live DOM (crisp text, real screenshots) laid exactly on the
//   glass with a CSS3D transform; it hides itself when the phone turns away.
// - optionally a Galaxy S26 Ultra in titanium slate standing behind it: crisp
//   tight-cornered satin titanium frame, matte Gorilla Armor back glass,
//   stepped dark-anodized + titanium camera rings with a rectangular 5x
//   periscope prism lens, Laser AF optical window, flush Fresnel flash, and
//   S Pen slot. Its screen is drawn into the scene as a texture.
//
// With both, the phone at the back shows its camera side; clicking either
// phone brings it forward, screen first, and sends the other one back.
//
// Built from primitives & procedural micro-textures: no downloaded models,
// and no logos or wordmarks.

type Num = number | MotionValue<number>;
const read = (v: Num | undefined, d = 0) => (v === undefined ? d : typeof v === "number" ? v : v.get());

export interface Twin {
  /** screenshot URLs (status bar already cropped off) */
  shots: string[];
  /** which one to show */
  shot: number;
  /** colour behind the drawn status bar */
  bg: string;
  /** per-screenshot override of bg */
  bgs?: Record<string, string>;
  /** "light" app = black status bar text */
  tone: "light" | "dark";
  /** per-screenshot override of tone */
  tones?: Record<string, "light" | "dark">;
  /** Android-only app: the Galaxy stays in front, the iPhone shows its back, no swapping */
  androidOnly?: boolean;
}

export interface Phone3DProps {
  screen: ReactNode;
  /** radians */
  rotateX?: Num;
  rotateY?: Num;
  rotateZ?: Num;
  /** world units */
  x?: Num;
  /** world units; the phone is 6.4 tall */
  y?: Num;
  scale?: Num;
  /** 0..1, widens camera framing when a side companion (like a printer) joins the stage */
  spread?: Num;
  /** 0..1, moves the bright light strip across the studio */
  sweep?: Num;
  /** share of the canvas height the phone fills when upright */
  fill?: number;
  /** extra 3D objects in the same scene (e.g. a card) */
  children?: ReactNode;
  /** the Android phone behind the iPhone, showing these screens; null hides it */
  twin?: Twin | null;
  /** a landscape Android tablet that takes the stage instead of the phones */
  tablet?: { shots: string[]; shot: number } | null;
  /** a desktop monitor (the Windows app) that takes the stage instead */
  desktop?: { shots: string[]; shot: number } | null;
  /** standalone device to render when twin is null/omitted (default "iphone") */
  device?: "iphone" | "android";
  className?: string;
  /** CSS phone shown when WebGL is unavailable */
  fallbackClassName?: string;
}

// ---------- shared ----------

// both phones share one footprint (≈ 72 × 150 mm) so the pair reads as a set
const W = 3.06;
const H = 6.4;
const D = 0.36;

function roundedRect(w: number, h: number, r: number, rBottom = r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + rBottom, y);
  s.lineTo(x + w - rBottom, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rBottom);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + rBottom);
  s.quadraticCurveTo(x, y, x + rBottom, y);
  return s;
}

function roundedRectPath(w: number, h: number, r: number) {
  const p = new THREE.Path();
  const x = -w / 2;
  const y = -h / 2;
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  return p;
}

function extrude(shape: THREE.Shape, depth: number, bevel: number, segments = 6, curve = 40) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segments,
    curveSegments: curve,
  });
  g.center();
  return g;
}

/** a flat shape whose UVs run 0..1 across its box, so a texture fits it */
function screenGeometry(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 40);
  const pos = g.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / w + 0.5;
    uv[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

// ---------- procedural micro-textures (cached once per session) ----------

interface MicroTextures {
  frostBump: THREE.CanvasTexture;
  frostRough: THREE.CanvasTexture;
  anodizedBump: THREE.CanvasTexture;
  brushBump: THREE.CanvasTexture;
  flashMap: THREE.CanvasTexture;
  flashBump: THREE.CanvasTexture;
  ringAoMap: THREE.CanvasTexture;
}

let cachedTextures: MicroTextures | null = null;

function getMicroTextures(): MicroTextures {
  if (cachedTextures) return cachedTextures;

  // deterministic PRNG so surface grain never flickers across mounts
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 1. Frosted etched back glass grain (256x256 tiled)
  const frostSize = 256;
  const fbC = document.createElement("canvas");
  const frC = document.createElement("canvas");
  fbC.width = frC.width = frostSize;
  fbC.height = frC.height = frostSize;
  const fbCtx = fbC.getContext("2d")!;
  const frCtx = frC.getContext("2d")!;
  const fbImg = fbCtx.createImageData(frostSize, frostSize);
  const frImg = frCtx.createImageData(frostSize, frostSize);
  for (let i = 0; i < frostSize * frostSize; i++) {
    const n = rand();
    const b = Math.round(112 + n * 32);
    const r = Math.round(150 + n * 40);
    const o = i * 4;
    fbImg.data[o] = fbImg.data[o + 1] = fbImg.data[o + 2] = b;
    fbImg.data[o + 3] = 255;
    frImg.data[o] = frImg.data[o + 1] = frImg.data[o + 2] = r;
    frImg.data[o + 3] = 255;
  }
  fbCtx.putImageData(fbImg, 0, 0);
  frCtx.putImageData(frImg, 0, 0);

  const frostBump = new THREE.CanvasTexture(fbC);
  frostBump.wrapS = frostBump.wrapT = THREE.RepeatWrapping;
  frostBump.repeat.set(6, 12);

  const frostRough = new THREE.CanvasTexture(frC);
  frostRough.wrapS = frostRough.wrapT = THREE.RepeatWrapping;
  frostRough.repeat.set(6, 12);

  // 2. Fine bead-blasted anodised aluminium grain (256x256)
  const anodizedBump = new THREE.CanvasTexture(fbC);
  anodizedBump.wrapS = anodizedBump.wrapT = THREE.RepeatWrapping;
  anodizedBump.repeat.set(10, 20);

  // 3. Brushed titanium grain (256x256 directional streaks)
  const brC = document.createElement("canvas");
  brC.width = brC.height = 256;
  const brCtx = brC.getContext("2d")!;
  brCtx.fillStyle = "#808080";
  brCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = Math.round(110 + rand() * 36);
    brCtx.fillStyle = `rgb(${v},${v},${v})`;
    brCtx.fillRect(0, y, 256, 1);
  }
  const brushBump = new THREE.CanvasTexture(brC);
  brushBump.wrapS = brushBump.wrapT = THREE.RepeatWrapping;
  brushBump.repeat.set(3, 6);

  // 4. True Tone Fresnel flash (warm amber + cool white dual LED + concentric ridges)
  const flSize = 128;
  const flC = document.createElement("canvas");
  const flBC = document.createElement("canvas");
  flC.width = flBC.width = flSize;
  flC.height = flBC.height = flSize;
  const flCtx = flC.getContext("2d")!;
  const flBCtx = flBC.getContext("2d")!;
  const cx = flSize / 2;

  const grad = flCtx.createLinearGradient(0, 12, 0, flSize - 12);
  grad.addColorStop(0, "#fff9ec");
  grad.addColorStop(0.45, "#f5e3ba");
  grad.addColorStop(0.55, "#eac787");
  grad.addColorStop(1, "#d9a95e");
  flCtx.fillStyle = grad;
  flCtx.fillRect(0, 0, flSize, flSize);

  flCtx.fillStyle = "rgba(120, 95, 60, 0.25)";
  flCtx.fillRect(16, cx - 1.5, flSize - 32, 3);

  flBCtx.fillStyle = "#808080";
  flBCtx.fillRect(0, 0, flSize, flSize);

  for (let ring = 1; ring <= 8; ring++) {
    const rr = (ring / 8.5) * (flSize * 0.46);
    flCtx.strokeStyle = ring % 2 === 0 ? "rgba(255,255,255,0.3)" : "rgba(130,105,70,0.18)";
    flCtx.lineWidth = 2;
    flCtx.beginPath();
    flCtx.arc(cx, cx, rr, 0, Math.PI * 2);
    flCtx.stroke();

    flBCtx.strokeStyle = ring % 2 === 0 ? "#d0d0d0" : "#3a3a3a";
    flBCtx.lineWidth = 3;
    flBCtx.beginPath();
    flBCtx.arc(cx, cx, rr, 0, Math.PI * 2);
    flBCtx.stroke();
  }

  const vig = flCtx.createRadialGradient(cx, cx, flSize * 0.22, cx, cx, flSize * 0.5);
  vig.addColorStop(0, "rgba(255,255,255,0)");
  vig.addColorStop(1, "rgba(40,32,20,0.45)");
  flCtx.fillStyle = vig;
  flCtx.fillRect(0, 0, flSize, flSize);

  const flashMap = new THREE.CanvasTexture(flC);
  flashMap.colorSpace = THREE.SRGBColorSpace;
  const flashBump = new THREE.CanvasTexture(flBC);

  // 5. Soft ambient occlusion halo under camera rings
  const aoSize = 128;
  const aoC = document.createElement("canvas");
  aoC.width = aoC.height = aoSize;
  const aoCtx = aoC.getContext("2d")!;
  const aoGrad = aoCtx.createRadialGradient(aoSize / 2, aoSize / 2, aoSize * 0.28, aoSize / 2, aoSize / 2, aoSize * 0.5);
  aoGrad.addColorStop(0, "rgba(0,0,0,0.62)");
  aoGrad.addColorStop(0.55, "rgba(0,0,0,0.28)");
  aoGrad.addColorStop(1, "rgba(0,0,0,0)");
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, aoSize, aoSize);
  const ringAoMap = new THREE.CanvasTexture(aoC);

  cachedTextures = { frostBump, frostRough, anodizedBump, brushBump, flashMap, flashBump, ringAoMap };
  return cachedTextures;
}

// ---------- precision 3D camera optics ----------

interface LensGeometries {
  outerRing: THREE.LatheGeometry;
  innerLip: THREE.LatheGeometry;
  baffleBarrel: THREE.LatheGeometry;
  opticDome: THREE.SphereGeometry;
  coverGlass: THREE.CircleGeometry;
  apertureRing: THREE.RingGeometry;
  pupil: THREE.CircleGeometry;
  periscopeMask: THREE.ShapeGeometry;
  periscopeBezel: THREE.ShapeGeometry;
}

const lensGeoCache = new Map<string, LensGeometries>();

function getLensGeometries(r: number, height: number): LensGeometries {
  const key = `${r.toFixed(3)}:${height.toFixed(3)}`;
  const hit = lensGeoCache.get(key);
  if (hit) return hit;

  // 1. Outer machined metal collar (flares subtly at base, crisp chamfered top edge)
  const outerPts = [
    new THREE.Vector2(r * 1.045, 0),
    new THREE.Vector2(r * 1.015, height * 0.14),
    new THREE.Vector2(r, height * 0.24),
    new THREE.Vector2(r, height * 0.85),
    new THREE.Vector2(r * 0.945, height),
    new THREE.Vector2(r * 0.86, height),
    new THREE.Vector2(r * 0.86, 0),
    new THREE.Vector2(r * 1.045, 0),
  ];
  const outerRing = new THREE.LatheGeometry(outerPts, 64);

  // 2. Inner chamfered metallic lip
  const innerLipPts = [
    new THREE.Vector2(r * 0.862, 0),
    new THREE.Vector2(r * 0.862, height * 0.985),
    new THREE.Vector2(r * 0.825, height * 0.985),
    new THREE.Vector2(r * 0.8, height * 0.9),
    new THREE.Vector2(r * 0.8, 0),
    new THREE.Vector2(r * 0.862, 0),
  ];
  const innerLip = new THREE.LatheGeometry(innerLipPts, 64);

  // 3. Recessed stepped matte-black optical baffle barrel (real physical depth)
  const bafflePts = [
    new THREE.Vector2(r * 0.802, height * 0.88),
    new THREE.Vector2(r * 0.72, height * 0.82),
    new THREE.Vector2(r * 0.72, height * 0.6),
    new THREE.Vector2(r * 0.62, height * 0.55),
    new THREE.Vector2(r * 0.62, height * 0.34),
    new THREE.Vector2(r * 0.52, height * 0.29),
    new THREE.Vector2(r * 0.52, height * 0.08),
    new THREE.Vector2(0.001, height * 0.08),
  ];
  const baffleBarrel = new THREE.LatheGeometry(bafflePts, 64);

  // 4. Gentle shallow convex optical meniscus sitting cleanly inside the barrel
  const opticDome = new THREE.SphereGeometry(r * 0.44, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.36);

  // 5. Outer sapphire crystal cover glass
  const coverGlass = new THREE.CircleGeometry(r * 0.815, 64);

  // 6. Aperture iris ring + deep dark central pupil (strictly below the optic dome)
  const apertureRing = new THREE.RingGeometry(r * 0.25, r * 0.5, 48);
  const pupil = new THREE.CircleGeometry(r * 0.25, 40);

  // 7. Periscope telephoto rounded-square cutout mask + inner trim bezel (Galaxy 5x lens)
  const maskShape = new THREE.Shape();
  maskShape.absarc(0, 0, r * 0.72, 0, Math.PI * 2, false);
  maskShape.holes.push(roundedRectPath(r * 0.74, r * 0.56, r * 0.09));
  const periscopeMask = new THREE.ShapeGeometry(maskShape, 36);

  const bezelShape = roundedRect(r * 0.78, r * 0.6, r * 0.11);
  bezelShape.holes.push(roundedRectPath(r * 0.73, r * 0.55, r * 0.085));
  const periscopeBezel = new THREE.ShapeGeometry(bezelShape, 24);

  const built: LensGeometries = {
    outerRing,
    innerLip,
    baffleBarrel,
    opticDome,
    coverGlass,
    apertureRing,
    pupil,
    periscopeMask,
    periscopeBezel,
  };
  lensGeoCache.set(key, built);
  return built;
}

/**
 * Multi-layered 3D camera lens: soft AO halo, machined outer metal bezel,
 * contrasting inner chamfer lip, deep stepped matte-black optical baffle barrel,
 * recessed multi-coated AR optic (or crisp rectangular periscope prism),
 * and transparent sapphire crystal cover glass.
 */
function Lens({
  x,
  y,
  r = 0.3,
  outerColor,
  innerColor,
  outerRough = 0.24,
  height = 0.09,
  periscope = false,
  arHue = "#040b18",
}: {
  x: number;
  y: number;
  r?: number;
  outerColor: string;
  innerColor?: string;
  outerRough?: number;
  height?: number;
  periscope?: boolean;
  arHue?: string;
}) {
  const g = useMemo(() => getLensGeometries(r, height), [r, height]);
  const tex = useMemo(() => getMicroTextures(), []);
  const lipColor = innerColor ?? outerColor;

  return (
    <group position={[x, y, 0]}>
      {/* soft contact shadow anchoring the lens onto the plateau / glass */}
      <mesh position={[0, 0, -0.001]}>
        <planeGeometry args={[r * 2.65, r * 2.65]} />
        <meshBasicMaterial map={tex.ringAoMap} transparent opacity={0.85} depthWrite={false} />
      </mesh>

      {/* machined outer bezel collar */}
      <mesh geometry={g.outerRing} rotation={[Math.PI / 2, 0, 0]}>
        <meshPhysicalMaterial
          color={outerColor}
          metalness={0.92}
          roughness={outerRough}
          bumpMap={tex.brushBump}
          bumpScale={0.0012}
          clearcoat={0.45}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* inner chamfered metallic rim */}
      <mesh geometry={g.innerLip} rotation={[Math.PI / 2, 0, 0]}>
        <meshPhysicalMaterial color={lipColor} metalness={0.95} roughness={0.18} clearcoat={0.6} clearcoatRoughness={0.12} />
      </mesh>

      {/* deep stepped matte-black optical barrel */}
      <mesh geometry={g.baffleBarrel} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#050507" metalness={0.15} roughness={0.88} side={THREE.DoubleSide} />
      </mesh>

      {periscope ? (
        <>
          {/* crisp rounded-rectangular periscope window mask & micro-rim */}
          <mesh geometry={g.periscopeMask} position={[0, 0, height * 0.56]}>
            <meshStandardMaterial color="#08080b" metalness={0.2} roughness={0.82} />
          </mesh>
          <mesh geometry={g.periscopeBezel} position={[0, 0, height * 0.57]}>
            <meshPhysicalMaterial color="#1f2127" metalness={0.85} roughness={0.28} />
          </mesh>
          {/* recessed optical prism glass safely behind the mask (no clipping) */}
          <mesh position={[0, 0, height * 0.24]} rotation={[0.07, -0.05, 0]}>
            <planeGeometry args={[r * 0.72, r * 0.54]} />
            <meshPhysicalMaterial
              color="#040c1c"
              metalness={0.22}
              roughness={0.03}
              clearcoat={1}
              clearcoatRoughness={0.02}
              iridescence={0.38}
              iridescenceIOR={1.45}
              iridescenceThicknessRange={[280, 420]}
            />
          </mesh>
        </>
      ) : (
        <>
          {/* dark metallic aperture iris */}
          <mesh geometry={g.apertureRing} position={[0, 0, height * 0.24]}>
            <meshPhysicalMaterial color="#121622" metalness={0.85} roughness={0.28} />
          </mesh>
          {/* deep dark central pupil */}
          <mesh geometry={g.pupil} position={[0, 0, height * 0.23]}>
            <meshStandardMaterial color="#020306" roughness={0.4} metalness={0.2} />
          </mesh>
          {/* shallow curved multi-coated inner lens element cleanly above iris/pupil */}
          <mesh geometry={g.opticDome} position={[0, 0, height * 0.24]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.2, 1]}>
            <meshPhysicalMaterial
              color={arHue}
              transparent
              opacity={0.78}
              metalness={0.12}
              roughness={0.02}
              clearcoat={1}
              clearcoatRoughness={0.01}
              iridescence={0.35}
              iridescenceIOR={1.45}
              iridescenceThicknessRange={[290, 410]}
              reflectivity={0.95}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {/* flush transparent sapphire crystal cover glass */}
      <mesh geometry={g.coverGlass} position={[0, 0, height * 0.89]}>
        <meshPhysicalMaterial
          color="#edf2ff"
          transparent
          opacity={0.14}
          roughness={0.015}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.01}
          ior={1.77}
          reflectivity={1}
          envMapIntensity={1.7}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** True Tone / Dual-LED Fresnel flash with metallic cup and concentric micro-lens. */
function Flash({ x, y, r = 0.11, bezel = "#c2bdb4" }: { x: number; y: number; r?: number; bezel?: string }) {
  const tex = useMemo(() => getMicroTextures(), []);
  return (
    <group position={[x, y, 0.002]}>
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[r * 0.82, r, 40]} />
        <meshPhysicalMaterial color={bezel} metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <circleGeometry args={[r * 0.84, 40]} />
        <meshPhysicalMaterial
          map={tex.flashMap}
          bumpMap={tex.flashBump}
          bumpScale={0.006}
          roughness={0.22}
          metalness={0.04}
          clearcoat={0.9}
          clearcoatRoughness={0.08}
        />
      </mesh>
    </group>
  );
}

/** LiDAR scanner (iPhone): brushed bezel ring, dark sapphire window, subtle indigo core. */
function LidarSensor({ x, y, r = 0.11, bezel = "#38111a" }: { x: number; y: number; r?: number; bezel?: string }) {
  return (
    <group position={[x, y, 0.002]}>
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[r * 0.84, r, 40]} />
        <meshPhysicalMaterial color={bezel} metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <circleGeometry args={[r * 0.84, 40]} />
        <meshPhysicalMaterial color="#07070c" metalness={0.2} roughness={0.03} clearcoat={1} clearcoatRoughness={0.02} iridescence={0.35} envMapIntensity={1.6} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[r * 0.44, 32]} />
        <meshPhysicalMaterial color="#17122c" metalness={0.35} roughness={0.08} iridescence={0.4} />
      </mesh>
    </group>
  );
}

/** Galaxy Laser AF module: recessed ring, glossy window, subtle dual IR emitter optics. */
function LaserAF({ x, y, r = 0.155 }: { x: number; y: number; r?: number }) {
  return (
    <group position={[x, y, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.006]}>
        <cylinderGeometry args={[r, r * 1.03, 0.012, 40]} />
        <meshPhysicalMaterial color="#2a2d34" metalness={0.9} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0.013]}>
        <circleGeometry args={[r * 0.84, 40]} />
        <meshPhysicalMaterial color="#05060a" metalness={0.18} roughness={0.03} clearcoat={1} clearcoatRoughness={0.02} iridescence={0.35} envMapIntensity={1.6} />
      </mesh>
      <mesh position={[0, r * 0.25, 0.014]}>
        <circleGeometry args={[r * 0.17, 24]} />
        <meshPhysicalMaterial color="#210d1b" metalness={0.4} roughness={0.1} iridescence={0.5} />
      </mesh>
      <mesh position={[0, -r * 0.25, 0.014]}>
        <circleGeometry args={[r * 0.17, 24]} />
        <meshPhysicalMaterial color="#160f26" metalness={0.4} roughness={0.1} iridescence={0.5} />
      </mesh>
    </group>
  );
}

/** Countersunk rear microphone pinhole. */
function MicHole({ x, y, r = 0.025, rim = "#3e111a" }: { x: number; y: number; r?: number; rim?: string }) {
  return (
    <group position={[x, y, 0.002]}>
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[r * 0.7, r * 1.15, 24]} />
        <meshPhysicalMaterial color={rim} metalness={0.82} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <circleGeometry args={[r * 0.7, 24]} />
        <meshStandardMaterial color="#020202" roughness={0.95} />
      </mesh>
    </group>
  );
}

// ---------- iPhone 18 Pro, burgundy ----------

const IP = {
  R: 0.48,
  BEZEL: 0.065,
  metal: "#561623", // bead-blasted anodised burgundy aluminium unibody
  metalEdge: "#6e1f2f", // machined burgundy lens collar
  ringInner: "#1e080d", // dark PVD inner chamfer
  antenna: "#380d16", // flush burgundy-tinted polymer antenna bands
  glass: "#3b0e18", // frosted matte textured glass panel below the camera bar
  BAR_W: W - 0.24,
  BAR_H: 1.64,
};
const IP_SW = W - IP.BEZEL * 2;
const IP_SH = H - IP.BEZEL * 2;
const SCREEN_PX = 400; // DOM width of the screen
const SCREEN_PX_H = Math.round((SCREEN_PX * IP_SH) / IP_SW);

function useIPhoneGeometries() {
  return useMemo(() => {
    const bevel = 0.04;
    const body = extrude(roundedRect(W - bevel * 2, H - bevel * 2, IP.R - bevel), D - bevel * 2, bevel, 6);
    const face = new THREE.ShapeGeometry(roundedRect(W - 0.045, H - 0.045, IP.R - 0.022), 40);
    // full-width camera bar plateau: follows the unibody's top corners, soft bottom corners
    const bBevel = 0.032;
    const bar = extrude(roundedRect(IP.BAR_W - bBevel * 2, IP.BAR_H - bBevel * 2, IP.R - 0.14 - bBevel, 0.32 - bBevel), 0.03, bBevel, 8);
    const barShadow = new THREE.ShapeGeometry(roundedRect(IP.BAR_W + 0.12, IP.BAR_H + 0.12, IP.R - 0.08, 0.38), 32);
    // recessed matte glass panel set into the aluminium unibody below the camera bar
    const panelH = H - IP.BAR_H - 0.46;
    const panelSeam = new THREE.ShapeGeometry(roundedRect(IP.BAR_W + 0.02, panelH + 0.02, 0.33, IP.R - 0.14), 40);
    const panel = new THREE.ShapeGeometry(roundedRect(IP.BAR_W - 0.01, panelH - 0.01, 0.32, IP.R - 0.15), 40);
    // rounded pill button geometry
    const pill = (w: number, h: number, d: number) => extrude(roundedRect(w, h, Math.min(w, h) * 0.45), d, 0.008, 3, 12);
    const btnAction = pill(0.028, 0.27, 0.1);
    const btnVol = pill(0.028, 0.54, 0.1);
    const btnSide = pill(0.028, 0.9, 0.1);
    const camCtrl = pill(0.012, 0.52, 0.1);
    return { body, face, bar, barShadow, panelSeam, panel, btnAction, btnVol, btnSide, camCtrl };
  }, []);
}

function IPhoneModel({ screen, screenRef, portal }: { screen: ReactNode; screenRef: React.RefObject<HTMLDivElement | null>; portal: React.RefObject<HTMLDivElement | null> }) {
  const g = useIPhoneGeometries();
  const tex = useMemo(() => getMicroTextures(), []);
  const r = IP.R - IP.BEZEL;

  const metal = (
    <meshPhysicalMaterial
      color={IP.metal}
      metalness={0.88}
      roughness={0.32}
      bumpMap={tex.anodizedBump}
      bumpScale={0.0008}
      clearcoat={0.28}
      clearcoatRoughness={0.32}
    />
  );

  const barY = H / 2 - IP.BAR_H / 2 - 0.13;
  const panelY = (barY - IP.BAR_H / 2 - (H / 2 - 0.16)) / 2 - 0.02;

  return (
    <group>
      {/* anodised burgundy aluminium unibody */}
      <mesh geometry={g.body}>{metal}</mesh>

      {/* flush burgundy polymer antenna break bands on side rails */}
      {[-H / 2 + 0.48, H / 2 - 0.48].map((ay) => (
        <group key={ay}>
          <mesh position={[-W / 2 + 0.002, ay, 0]}>
            <boxGeometry args={[0.012, 0.04, D - 0.08]} />
            <meshStandardMaterial color={IP.antenna} roughness={0.68} />
          </mesh>
          <mesh position={[W / 2 - 0.002, ay, 0]}>
            <boxGeometry args={[0.012, 0.04, D - 0.08]} />
            <meshStandardMaterial color={IP.antenna} roughness={0.68} />
          </mesh>
        </group>
      ))}

      {/* front: black glass with the live DOM screen */}
      <mesh geometry={g.face} position={[0, 0, D / 2 + 0.001]}>
        <meshPhysicalMaterial color="#020203" roughness={0.12} clearcoat={0.9} clearcoatRoughness={0.08} />
      </mesh>
      <Html
        transform
        // a fixed mount point: drei's default target changes once events connect,
        // which remounts the overlay empty
        portal={portal as React.RefObject<HTMLElement>}
        position={[0, 0, D / 2 + 0.004]}
        distanceFactor={(IP_SW * 400) / SCREEN_PX}
        zIndexRange={[1, 0]}
        pointerEvents="none"
        style={{ pointerEvents: "none" }}
      >
        <div
          ref={screenRef}
          data-phone-screen=""
          className="relative overflow-hidden bg-black [container-type:inline-size]"
          style={{ width: SCREEN_PX, height: SCREEN_PX_H, borderRadius: `${(r / IP_SW) * 100}% / ${(r / IP_SH) * 100}%` }}
        >
          {screen}
          {/* glass glare; --glare is driven by the phone's angle */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
            style={{
              background:
                "linear-gradient(115deg, transparent calc(var(--glare, 0.5) * 100% - 30%), rgba(255,255,255,0.10) calc(var(--glare, 0.5) * 100% - 4%), rgba(255,255,255,0.03) calc(var(--glare, 0.5) * 100% + 6%), transparent calc(var(--glare, 0.5) * 100% + 30%))",
            }}
          />
          <DynamicIsland />
        </div>
      </Html>

      {/* back, laid out as seen from behind (x to the viewer's right) */}
      <group position={[0, 0, -D / 2]} rotation={[0, Math.PI, 0]}>
        {/* CNC seam around the matte glass window */}
        <mesh geometry={g.panelSeam} position={[0, panelY, 0.001]}>
          <meshStandardMaterial color="#27090f" roughness={0.8} />
        </mesh>

        {/* frosted matte textured burgundy glass panel below the camera bar */}
        <mesh geometry={g.panel} position={[0, panelY, 0.002]}>
          <meshPhysicalMaterial
            color={IP.glass}
            metalness={0.14}
            roughness={0.62}
            roughnessMap={tex.frostRough}
            bumpMap={tex.frostBump}
            bumpScale={0.0018}
            clearcoat={0.08}
            clearcoatRoughness={0.7}
          />
        </mesh>

        {/* soft AO shadow grounding the camera bar onto the unibody */}
        <mesh geometry={g.barShadow} position={[0, barY - 0.015, 0.003]}>
          <meshBasicMaterial color="#000" transparent opacity={0.26} depthWrite={false} />
        </mesh>

        {/* full-width sculpted camera bar (front face sits at local z = +0.047) */}
        <group position={[0, barY, 0.042]}>
          <mesh geometry={g.bar}>
            <meshPhysicalMaterial
              color={IP.metal}
              metalness={0.9}
              roughness={0.26}
              bumpMap={tex.anodizedBump}
              bumpScale={0.0007}
              clearcoat={0.42}
              clearcoatRoughness={0.2}
            />
          </mesh>

          {/* placed cleanly at z = 0.048 above bar surface (0.047) so zero z-fighting */}
          <group position={[0, 0, 0.048]}>
            {/* three cameras in a triangle on the left */}
            <Lens x={-0.88} y={0.37} r={0.295} outerColor={IP.metalEdge} innerColor={IP.ringInner} outerRough={0.22} height={0.095} arHue="#050e1c" />
            <Lens x={-0.88} y={-0.37} r={0.295} outerColor={IP.metalEdge} innerColor={IP.ringInner} outerRough={0.22} height={0.095} arHue="#060d1e" />
            <Lens x={-0.23} y={0} r={0.295} outerColor={IP.metalEdge} innerColor={IP.ringInner} outerRough={0.22} height={0.095} arHue="#040f1a" />

            {/* True Tone Fresnel flash, LiDAR optical window and rear microphone on the right */}
            <Flash x={0.86} y={0.35} r={0.115} bezel="#b88982" />
            <LidarSensor x={0.86} y={-0.35} r={0.115} bezel="#360e16" />
            <MicHole x={0.56} y={0.44} r={0.025} rim="#752535" />
          </group>
        </group>
      </group>

      {/* side buttons: Action + Vol+ + Vol- on left, Side + flush Camera Control on right */}
      <mesh geometry={g.btnAction} position={[-W / 2 - 0.012, H / 2 - 1.15, 0]}>{metal}</mesh>
      <mesh geometry={g.btnVol} position={[-W / 2 - 0.012, H / 2 - 1.74, 0]}>{metal}</mesh>
      <mesh geometry={g.btnVol} position={[-W / 2 - 0.012, H / 2 - 2.42, 0]}>{metal}</mesh>
      <mesh geometry={g.btnSide} position={[W / 2 + 0.012, H / 2 - 2.0, 0]}>{metal}</mesh>

      {/* Camera Control flush sapphire capacitive strip */}
      <mesh geometry={g.camCtrl} position={[W / 2 - 0.002, -0.75, 0]}>
        <meshPhysicalMaterial color="#481420" metalness={0.5} roughness={0.12} clearcoat={0.95} />
      </mesh>

      {/* bottom USB-C port & speaker micro-holes */}
      <mesh position={[0, -H / 2 - 0.001, 0]}>
        <boxGeometry args={[0.38, 0.01, 0.11]} />
        <meshStandardMaterial color="#0b0b0c" roughness={0.85} />
      </mesh>
      {[-0.68, -0.58, -0.48, 0.48, 0.58, 0.68].map((sx) => (
        <mesh key={sx} position={[sx, -H / 2 - 0.001, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.01, 12]} />
          <meshStandardMaterial color="#0e0e10" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/** The pill cut-out at the top of the screen (sized from the real proportions). */
export function DynamicIsland() {
  return <span aria-hidden="true" className="absolute left-1/2 top-[1.25%] z-20 h-[4.2%] w-[31%] -translate-x-1/2 rounded-full bg-black" />;
}

/** Centered punch-hole camera cut-out for the Galaxy front display. */
export function PunchHole() {
  return <span aria-hidden="true" className="absolute left-1/2 top-[2.1%] z-20 aspect-square w-[4.4%] -translate-x-1/2 rounded-full bg-black" />;
}

// ---------- Galaxy S26 Ultra, titanium slate ----------

const GX = {
  R: 0.17, // crisp Ultra corners
  BEZEL: 0.065,
  frame: "#8a8f98", // satin brushed titanium frame rails
  antenna: "#484c54",
  back: "#363a44", // matte Gorilla Armor titanium-slate glass
  ringOuter: "#1a1c20", // dark anodized outer camera collar
  ringInner: "#9ea4ad", // brushed titanium inner lip
};
const GX_SW = W - GX.BEZEL * 2;
const GX_SH = H - GX.BEZEL * 2;

function useGalaxyGeometries() {
  return useMemo(() => {
    const bevel = 0.022; // flat vertical rails, crisp chamfers
    const body = extrude(roundedRect(W - bevel * 2, H - bevel * 2, GX.R - bevel), D - 0.02 - bevel * 2, bevel, 4);
    const face = new THREE.ShapeGeometry(roundedRect(W - 0.045, H - 0.045, GX.R - 0.022), 40);
    const backSeam = new THREE.ShapeGeometry(roundedRect(W - 0.085, H - 0.085, GX.R - 0.042), 40);
    const backPanel = new THREE.ShapeGeometry(roundedRect(W - 0.105, H - 0.105, GX.R - 0.052), 40);
    const screen = screenGeometry(GX_SW, GX_SH, GX.R - GX.BEZEL);
    const pill = (w: number, h: number, d: number) => extrude(roundedRect(w, h, Math.min(w, h) * 0.4), d, 0.007, 3, 12);
    const btnVol = pill(0.026, 0.62, 0.095);
    const btnPwr = pill(0.026, 0.36, 0.095);
    return { body, face, backSeam, backPanel, screen, btnVol, btnPwr };
  }, []);
}

// Draws a screenshot under an Android status bar (time left, centre
// punch-hole, signal and battery right) into a texture for the Galaxy screen.
function useGalaxyTextures(twin: Twin | null | undefined) {
  const [tex, setTex] = useState<Record<string, THREE.CanvasTexture>>({});
  const key = twin ? `${twin.shots.join("|")}#${twin.bg}#${twin.tone}#${JSON.stringify(twin.bgs ?? {})}#${JSON.stringify(twin.tones ?? {})}` : "";
  useEffect(() => {
    if (!twin) return;
    let alive = true;
    const made: THREE.CanvasTexture[] = [];
    const w = 780;
    const h = Math.round((w * GX_SH) / GX_SW);
    const sb = Math.round(w * 0.085);
    for (const src of twin.shots) {
      const ink = (twin.tones?.[src] ?? twin.tone) === "light" ? "#000" : "#fff";
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      img.onload = () => {
        if (!alive) return;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d")!;
        x.fillStyle = twin.bgs?.[src] ?? twin.bg;
        x.fillRect(0, 0, w, h);
        x.drawImage(img, 0, sb, w, (w * img.height) / img.width);
        x.fillStyle = ink;
        x.font = `500 ${Math.round(w * 0.036)}px Inter, system-ui, sans-serif`;
        x.textBaseline = "middle";
        x.fillText("9:41", w * 0.07, sb * 0.55);
        const bx = w * 0.85;
        const by = sb * 0.55;
        [0.35, 0.55, 0.75, 1].forEach((f, i) => x.fillRect(bx - w * 0.075 + i * w * 0.012, by + w * 0.012 - w * 0.024 * f, w * 0.008, w * 0.024 * f));
        x.fillRect(bx, by - w * 0.013, w * 0.022, w * 0.026);
        x.fillRect(bx + w * 0.022, by - w * 0.005, w * 0.003, w * 0.01);
        x.fillStyle = "#000";
        x.beginPath();
        x.arc(w / 2, sb * 0.55, w * 0.018, 0, Math.PI * 2);
        x.fill();
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        made.push(t);
        setTex((prev) => ({ ...prev, [src]: t }));
      };
    }
    return () => {
      alive = false;
      made.forEach((t) => t.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuilt only when the screens themselves change
  }, [key]);
  return tex;
}

function GalaxyModel({
  twin,
  screen,
  screenRef,
  portal,
}: {
  twin: Twin | null | undefined;
  screen?: ReactNode;
  screenRef?: React.RefObject<HTMLDivElement | null>;
  portal?: React.RefObject<HTMLDivElement | null>;
}) {
  const g = useGalaxyGeometries();
  const texMap = useGalaxyTextures(twin);
  const micro = useMemo(() => getMicroTextures(), []);
  const src = twin ? twin.shots[Math.min(twin.shot, twin.shots.length - 1)] : undefined;
  const map = src ? texMap[src] : undefined;
  const r = GX.R - GX.BEZEL;
  const gxScreenPxH = Math.round((SCREEN_PX * GX_SH) / GX_SW);

  const frame = (
    <meshPhysicalMaterial
      color={GX.frame}
      metalness={0.92}
      roughness={0.28}
      bumpMap={micro.brushBump}
      bumpScale={0.001}
      clearcoat={0.28}
      clearcoatRoughness={0.28}
    />
  );

  // Top-left of back as viewed from behind
  const col1X = -W / 2 + 0.56;
  const col2X = -W / 2 + 1.24;
  const row1Y = H / 2 - 0.6;
  const row2Y = H / 2 - 1.38;
  const row3Y = H / 2 - 2.16;

  return (
    <group>
      {/* titanium frame */}
      <mesh geometry={g.body}>{frame}</mesh>

      {/* flush antenna breaks */}
      {[-H / 2 + 0.42, H / 2 - 0.42].map((ay) => (
        <group key={ay}>
          <mesh position={[-W / 2 + 0.002, ay, 0]}>
            <boxGeometry args={[0.012, 0.04, D - 0.08]} />
            <meshStandardMaterial color={GX.antenna} roughness={0.7} />
          </mesh>
          <mesh position={[W / 2 - 0.002, ay, 0]}>
            <boxGeometry args={[0.012, 0.04, D - 0.08]} />
            <meshStandardMaterial color={GX.antenna} roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* front glass + live DOM screen (lone Android mode) or rendered screenshot texture */}
      <mesh geometry={g.face} position={[0, 0, D / 2 - 0.01 + 0.001]}>
        <meshPhysicalMaterial color="#020203" roughness={0.1} clearcoat={0.9} clearcoatRoughness={0.06} />
      </mesh>
      {screen && screenRef && portal ? (
        <Html
          transform
          portal={portal as React.RefObject<HTMLElement>}
          position={[0, 0, D / 2 - 0.01 + 0.004]}
          distanceFactor={(GX_SW * 400) / SCREEN_PX}
          zIndexRange={[1, 0]}
          pointerEvents="none"
          style={{ pointerEvents: "none" }}
        >
          <div
            ref={screenRef}
            data-phone-screen=""
            className="relative overflow-hidden bg-black [container-type:inline-size]"
            style={{ width: SCREEN_PX, height: gxScreenPxH, borderRadius: `${(r / GX_SW) * 100}% / ${(r / GX_SH) * 100}%` }}
          >
            {screen}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30"
              style={{
                background:
                  "linear-gradient(115deg, transparent calc(var(--glare, 0.5) * 100% - 30%), rgba(255,255,255,0.10) calc(var(--glare, 0.5) * 100% - 4%), rgba(255,255,255,0.03) calc(var(--glare, 0.5) * 100% + 6%), transparent calc(var(--glare, 0.5) * 100% + 30%))",
              }}
            />
            <PunchHole />
          </div>
        </Html>
      ) : (
        <mesh geometry={g.screen} position={[0, 0, D / 2 - 0.01 + 0.003]}>
          {/* keyed: a reused material would keep the black colour and tint the screenshot black */}
          <meshBasicMaterial key={src && map ? src : "off"} color={map ? "#fff" : "#000"} map={map ?? null} toneMapped={false} />
        </mesh>
      )}

      {/* back, laid out as seen from behind */}
      <group position={[0, 0, -D / 2 + 0.01]} rotation={[0, Math.PI, 0]}>
        {/* hairline frame-to-glass seam */}
        <mesh geometry={g.backSeam} position={[0, 0, 0.001]}>
          <meshStandardMaterial color="#1c1e22" roughness={0.8} />
        </mesh>

        {/* matte frosted Gorilla Armor glass */}
        <mesh geometry={g.backPanel} position={[0, 0, 0.002]}>
          <meshPhysicalMaterial
            color={GX.back}
            metalness={0.06}
            roughness={0.68}
            roughnessMap={micro.frostRough}
            bumpMap={micro.frostBump}
            bumpScale={0.0018}
            clearcoat={0.06}
            clearcoatRoughness={0.72}
          />
        </mesh>

        {/* camera array placed cleanly at z = 0.004 above backPanel (0.002) */}
        <group position={[0, 0, 0.004]}>
          {/* Left column: Ultra-wide, 200MP Wide, 5x Periscope Telephoto (rectangular prism) */}
          <Lens x={col1X} y={row1Y} r={0.285} outerColor={GX.ringOuter} innerColor={GX.ringInner} outerRough={0.28} height={0.078} arHue="#040d1d" />
          <Lens x={col1X} y={row2Y} r={0.295} outerColor={GX.ringOuter} innerColor={GX.ringInner} outerRough={0.28} height={0.084} arHue="#050e20" />
          <Lens x={col1X} y={row3Y} r={0.285} outerColor={GX.ringOuter} innerColor={GX.ringInner} outerRough={0.28} height={0.078} periscope />

          {/* Right column: Laser AF (top), flush Fresnel Flash (between), 3x Telephoto (middle) */}
          <LaserAF x={col2X} y={row1Y} r={0.15} />
          <Flash x={col2X} y={(row1Y + row2Y) / 2} r={0.095} bezel="#b4b8c0" />
          <Lens x={col2X} y={row2Y} r={0.215} outerColor={GX.ringOuter} innerColor={GX.ringInner} outerRough={0.28} height={0.068} arHue="#050f1e" />
          <MicHole x={col2X - 0.3} y={(row1Y + row2Y) / 2} r={0.022} rim="#50545e" />
        </group>
      </group>

      {/* volume rocker & power button on right edge (as seen from front) */}
      <mesh geometry={g.btnVol} position={[W / 2 + 0.012, H / 2 - 1.55, 0]}>{frame}</mesh>
      <mesh geometry={g.btnPwr} position={[W / 2 + 0.012, H / 2 - 2.32, 0]}>{frame}</mesh>

      {/* bottom edge: S Pen slot, USB-C port, speaker cutout */}
      <mesh position={[-W / 2 + 0.45, -H / 2 - 0.002, 0]}>
        <boxGeometry args={[0.38, 0.01, 0.14]} />
        <meshPhysicalMaterial color="#444850" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, -H / 2 - 0.002, 0]}>
        <boxGeometry args={[0.36, 0.01, 0.1]} />
        <meshStandardMaterial color="#09090b" roughness={0.85} />
      </mesh>
      <mesh position={[0.56, -H / 2 - 0.002, 0]}>
        <boxGeometry args={[0.32, 0.008, 0.045]} />
        <meshStandardMaterial color="#0c0c0e" roughness={0.9} />
      </mesh>
    </group>
  );
}

// ---------- Android tablet, graphite, landscape ----------

const TB = {
  W: 9.0,
  H: 5.74,
  D: 0.22,
  R: 0.36,
  BEZEL: 0.2,
  frame: "#5e6064",
  back: "#4f5155",
};
const TB_SW = TB.W - TB.BEZEL * 2;
const TB_SH = TB_SW / 1.6; // the screenshots are 2560 × 1600

function useTabletGeometries() {
  return useMemo(() => {
    const bevel = 0.03;
    const body = extrude(roundedRect(TB.W - bevel * 2, TB.H - bevel * 2, TB.R - bevel / 2), TB.D - bevel * 2, bevel, 4);
    const face = new THREE.ShapeGeometry(roundedRect(TB.W - 0.04, TB.H - 0.04, TB.R - 0.02), 40);
    const screen = screenGeometry(TB_SW, TB_SH, 0.12);
    return { body, face, screen };
  }, []);
}

function useImageTextures(srcs: string[] | undefined) {
  const [tex, setTex] = useState<Record<string, THREE.Texture>>({});
  const key = srcs?.join("|") ?? "";
  useEffect(() => {
    if (!srcs?.length) return;
    let alive = true;
    const loader = new THREE.TextureLoader();
    const made: THREE.Texture[] = [];
    for (const src of srcs) {
      loader.load(src, (t) => {
        if (!alive) return t.dispose();
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        made.push(t);
        setTex((prev) => ({ ...prev, [src]: t }));
      });
    }
    return () => {
      alive = false;
      made.forEach((t) => t.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reloaded only when the list of screens changes
  }, [key]);
  return tex;
}

function TabletModel({ tablet }: { tablet: { shots: string[]; shot: number } | null }) {
  const g = useTabletGeometries();
  const tex = useImageTextures(tablet?.shots);
  const src = tablet ? tablet.shots[Math.min(tablet.shot, tablet.shots.length - 1)] : undefined;
  const map = src ? tex[src] : undefined;
  const frame = <meshPhysicalMaterial color={TB.frame} metalness={1} roughness={0.38} clearcoat={0.3} clearcoatRoughness={0.4} />;
  const gap = (TB.H - TB_SH) / 2;
  return (
    <group>
      <mesh geometry={g.body}>{frame}</mesh>
      <mesh geometry={g.face} position={[0, 0, TB.D / 2 + 0.001]}>
        <meshPhysicalMaterial color="#020203" roughness={0.12} clearcoat={0.8} clearcoatRoughness={0.08} />
      </mesh>
      <mesh geometry={g.screen} position={[0, 0, TB.D / 2 + 0.003]}>
        {/* keyed: a reused material would keep the black colour and tint the screenshot black */}
        <meshBasicMaterial key={src && map ? src : "off"} color={map ? "#fff" : "#000"} map={map ?? null} toneMapped={false} />
      </mesh>
      {/* front camera, centred in the top bezel (landscape) */}
      <mesh position={[0, TB.H / 2 - gap / 2, TB.D / 2 + 0.003]}>
        <circleGeometry args={[0.045, 24]} />
        <meshPhysicalMaterial color="#0c0f18" roughness={0.05} clearcoat={1} />
      </mesh>
      {/* back: one camera and flash in the corner */}
      <group position={[0, 0, -TB.D / 2]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={g.face} position={[0, 0, 0.001]}>
          <meshPhysicalMaterial color={TB.back} metalness={0.6} roughness={0.45} clearcoat={0.3} clearcoatRoughness={0.4} />
        </mesh>
        <group position={[-TB.W / 2 + 0.55, TB.H / 2 - 0.55, 0.001]}>
          <Lens x={0} y={0} r={0.22} outerColor={TB.frame} outerRough={0.3} height={0.05} />
          <Flash x={0.5} y={0} r={0.07} />
        </group>
      </group>
      {/* power and volume on the top edge */}
      {[
        { x: TB.W / 2 - 1.3, w: 0.55 },
        { x: TB.W / 2 - 2.2, w: 0.85 },
      ].map((b) => (
        <mesh key={b.x} position={[b.x, TB.H / 2 + 0.012, 0]}>
          <boxGeometry args={[b.w, 0.03, 0.09]} />
          {frame}
        </mesh>
      ))}
    </group>
  );
}

// ---------- desktop monitor (Windows app), aluminium, 16:10 ----------

const MN = {
  W: 9.6,
  BEZEL: 0.12,
  CHIN: 0.3,
  D: 0.16,
  metal: "#a3a5a9",
  back: "#b9bbbf",
};
const MN_SW = MN.W - MN.BEZEL * 2;
const MN_SH = MN_SW / 1.6; // screenshots are 2560 × 1600
const MN_H = MN_SH + MN.BEZEL + MN.CHIN;
const MN_NECK = 1.7; // stand height below the panel
// the panel sits high so panel + stand are centred on the origin
const MN_Y = MN_NECK / 2;

function useMonitorGeometries() {
  return useMemo(() => {
    const bevel = 0.02;
    const body = extrude(roundedRect(MN.W - bevel * 2, MN_H - bevel * 2, 0.14), MN.D - bevel * 2, bevel, 3);
    const face = new THREE.ShapeGeometry(roundedRect(MN.W - 0.03, MN_H - 0.03, 0.13), 24);
    const screen = screenGeometry(MN_SW, MN_SH, 0.03);
    const housing = extrude(roundedRect(MN.W * 0.62, MN_H * 0.6, 0.5), 0.22, 0.08, 6);
    const neck = extrude(roundedRect(0.9, MN_NECK + 1.6, 0.12), 0.12, 0.03, 3);
    const base = extrude(roundedRect(3.0, 1.7, 0.45), 0.07, 0.03, 4);
    return { body, face, screen, housing, neck, base };
  }, []);
}

function MonitorModel({ desktop }: { desktop: { shots: string[]; shot: number } | null }) {
  const g = useMonitorGeometries();
  const tex = useImageTextures(desktop?.shots);
  const src = desktop ? desktop.shots[Math.min(desktop.shot, desktop.shots.length - 1)] : undefined;
  const map = src ? tex[src] : undefined;
  const metal = <meshPhysicalMaterial color={MN.metal} metalness={1} roughness={0.34} clearcoat={0.3} clearcoatRoughness={0.35} />;
  const screenY = (MN.CHIN - MN.BEZEL) / 2;
  return (
    <group position={[0, MN_Y, 0]}>
      {/* panel */}
      <mesh geometry={g.body}>{metal}</mesh>
      <mesh geometry={g.face} position={[0, 0, MN.D / 2 + 0.001]}>
        <meshPhysicalMaterial color="#050506" roughness={0.18} clearcoat={0.7} clearcoatRoughness={0.1} />
      </mesh>
      <mesh geometry={g.screen} position={[0, screenY, MN.D / 2 + 0.008]}>
        {/* keyed: a reused material would keep the black colour and tint the screenshot black */}
        <meshBasicMaterial key={src && map ? src : "off"} color={map ? "#fff" : "#000"} map={map ?? null} toneMapped={false} />
      </mesh>
      {/* aluminium chin */}
      <mesh position={[0, -MN_H / 2 + MN.CHIN / 2 - 0.01, MN.D / 2 + 0.002]}>
        <planeGeometry args={[MN.W - 0.06, MN.CHIN - 0.04]} />
        <meshPhysicalMaterial color={MN.metal} metalness={1} roughness={0.42} />
      </mesh>
      {/* rear housing, neck and base */}
      <mesh geometry={g.housing} position={[0, 0.1, -MN.D / 2 - 0.1]}>
        <meshPhysicalMaterial color={MN.back} metalness={1} roughness={0.4} />
      </mesh>
      <mesh geometry={g.neck} position={[0, -MN_H / 2 - MN_NECK / 2 + 0.8, -MN.D / 2 - 0.32]}>{metal}</mesh>
      <mesh geometry={g.base} position={[0, -MN_H / 2 - MN_NECK, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        {metal}
      </mesh>
    </group>
  );
}

// ---------- rig ----------

// slots for the pair: the front phone shows its screen, the back one its camera
// the back phone stands to the left, so its cameras (top-left of its back) stay in view
const FRONT = { x: 1.15, y: 0, z: 0, ry: 0 };
const BACK = { x: -0.7, y: 0.2, z: -1.9, ry: Math.PI - 0.34 };
// width of the pair as seen from the front, for framing
const PAIR_W = W + Math.abs(BACK.x - FRONT.x) + 0.6;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const _n = new THREE.Vector3();
const _c = new THREE.Vector3();
const _p = new THREE.Vector3();

function place(o: THREE.Object3D, from: typeof FRONT, to: typeof FRONT, t: number, lift: number) {
  // an arc in depth so the two phones pass each other instead of colliding
  o.position.set(lerp(from.x, to.x, t), lerp(from.y, to.y, t), lerp(from.z, to.z, t) + Math.sin(Math.PI * t) * lift);
  o.rotation.y = lerp(from.ry, to.ry, t);
}

function Rig({
  p,
  fill,
  iphone,
  galaxy,
  tabletNode,
  hasTablet,
  desktopNode,
  hasDesktop,
  hasTwin,
  soloAndroid,
  flipped,
  locked,
  onPick,
  screenRef,
  portal,
}: {
  p: Phone3DProps;
  fill: number;
  iphone: ReactNode;
  galaxy: ReactNode;
  tabletNode: ReactNode;
  hasTablet: boolean;
  desktopNode: ReactNode;
  hasDesktop: boolean;
  hasTwin: boolean;
  soloAndroid: boolean;
  flipped: boolean;
  /** the pair can't be swapped (Android-only app) */
  locked: boolean;
  onPick: (which: "iphone" | "galaxy") => void;
  screenRef: React.RefObject<HTMLDivElement | null>;
  portal: React.RefObject<HTMLDivElement | null>;
}) {
  const group = useRef<THREE.Group>(null);
  const ipRef = useRef<THREE.Group>(null);
  const gxRef = useRef<THREE.Group>(null);
  const tbRef = useRef<THREE.Group>(null);
  const tab = useRef(hasTablet ? 1 : 0);
  const dkRef = useRef<THREE.Group>(null);
  const desk = useRef(hasDesktop ? 1 : 0);
  const amt = useRef(hasTwin ? 1 : 0);
  const flip = useRef(flipped ? 1 : 0);
  const first = useRef(true);

  // follow the scroll-driven values with a little inertia, like a real camera rig
  useFrame((state, dt) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const size = state.size;
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 9);
    g.rotation.x += (read(p.rotateX) - g.rotation.x) * k;
    g.rotation.y += (read(p.rotateY) - g.rotation.y) * k;
    g.rotation.z += (read(p.rotateZ) - g.rotation.z) * k;
    g.position.x += (read(p.x) - g.position.x) * k;
    g.position.y += (read(p.y) - g.position.y) * k;
    const s = read(p.scale, 1);
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * k);

    // the pair eases in and out, and swaps when a phone is picked
    const slow = 1 - Math.exp(-dt * 4);
    amt.current += ((hasTwin ? 1 : 0) - amt.current) * slow;
    flip.current += ((hasTwin && flipped ? 1 : 0) - flip.current) * slow;
    tab.current += ((hasTablet ? 1 : 0) - tab.current) * slow;
    desk.current += ((hasDesktop ? 1 : 0) - desk.current) * slow;
    const a = amt.current;
    const f = flip.current;
    const t = tab.current;
    const d = desk.current;
    const sp = read(p.spread, 0);
    // how much of the stage the big devices own (the phones get the rest)
    const big = Math.min(1, t + d);

    // the camera pulls back to frame the pair or companion hardware
    const vFov = (camera.fov * Math.PI) / 180;
    const tanH = Math.tan(vFov / 2);
    const aspect = size.width / size.height;
    const spreadSpan = Math.max(a, sp * 0.9);
    // a lone phone takes ~2/3 of the width; the pair may use ~85%
    const phoneZ = Math.max(H / fill / 2 / tanH, (W + (PAIR_W - W) * spreadSpan) / (0.64 + 0.2 * spreadSpan) / 2 / tanH / aspect);
    // the tablet fills ~94% of the width
    const tabletZ = Math.max(TB.H / fill / 2 / tanH, TB.W / 0.94 / 2 / tanH / aspect);
    // the monitor (with its stand) fills ~94% of the width
    const deskZ = Math.max((MN_H + MN_NECK) / fill / 2 / tanH, MN.W / 0.94 / 2 / tanH / aspect);
    const z = phoneZ * (1 - big) + tabletZ * t + deskZ * d;
    camera.position.z = first.current ? z : camera.position.z + (z - camera.position.z) * k;
    first.current = false;

    const ip = ipRef.current;
    const gx = gxRef.current;
    // the phones step aside for the tablet
    const phoneScale = Math.max(0.001, 1 - big);
    if (ip) {
      if (soloAndroid) {
        ip.visible = false;
      } else {
        place(ip, FRONT, BACK, f, -0.7);
        // blend from the lone centred phone into the pair
        ip.position.multiplyScalar(a);
        ip.rotation.y *= a;
        ip.scale.setScalar(phoneScale);
        ip.visible = big < 0.99;
      }
    }
    const dk = dkRef.current;
    if (dk) {
      dk.visible = d > 0.01;
      dk.position.y = (1 - d) * -10;
      dk.rotation.x = (1 - d) * 0.5;
    }
    const tb = tbRef.current;
    if (tb) {
      tb.visible = t > 0.01;
      tb.position.y = (1 - t) * -9;
      tb.rotation.x = (1 - t) * 0.6;
    }
    if (gx) {
      if (soloAndroid) {
        gx.visible = big < 0.99;
        gx.position.set(0, 0, 0);
        gx.rotation.y = 0;
        gx.scale.setScalar(phoneScale);
      } else {
        gx.visible = a > 0.01 && big < 0.99;
        place(gx, BACK, FRONT, f, 1.5);
        // tucks away behind the iPhone when the pair is off
        gx.position.x *= a;
        gx.scale.setScalar((0.6 + 0.4 * a) * phoneScale);
      }
    }

    // the DOM screen sits above the canvas: hide it when the active phone's face turns away
    const el = screenRef.current;
    const active = soloAndroid ? gx : ip;
    if (el && active) {
      active.updateMatrixWorld();
      _n.set(0, 0, 1).transformDirection(active.matrixWorld);
      active.getWorldPosition(_p);
      _c.copy(camera.position).sub(_p).normalize();
      const facing = _n.dot(_c);
      // fade out well before edge-on, where a flat layer would show as a sliver
      const o = Math.min(1, Math.max(0, (facing - 0.18) / 0.22)) * (1 - big);
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0 ? "visible" : "hidden";
      el.style.setProperty("--glare", (0.5 - Math.sin(g.rotation.y + active.rotation.y) * 0.9 + g.rotation.x * 0.4).toFixed(3));
    }
  });

  const pick = (which: "iphone" | "galaxy") => (e: ThreeEvent<MouseEvent>) => {
    if (!hasTwin || locked) return;
    e.stopPropagation();
    onPick(which);
  };
  const hover = (on: boolean) => () => {
    if (hasTwin && !locked) document.body.style.cursor = on ? "pointer" : "";
  };

  return (
    <group ref={group}>
      <group ref={ipRef} onClick={pick("iphone")} onPointerOver={hover(true)} onPointerOut={hover(false)}>
        {iphone}
        {hasTwin && !locked && <Label portal={portal}>iOS</Label>}
      </group>
      <group ref={gxRef} visible={hasTwin} onClick={pick("galaxy")} onPointerOver={hover(true)} onPointerOut={hover(false)}>
        {galaxy}
        {hasTwin && <Label portal={portal}>Android</Label>}
      </group>
      <group ref={tbRef} visible={hasTablet}>
        {tabletNode}
      </group>
      <group ref={dkRef} visible={hasDesktop}>
        {desktopNode}
      </group>
    </group>
  );
}

/** platform name under a phone */
function Label({ children, portal }: { children: ReactNode; portal: React.RefObject<HTMLDivElement | null> }) {
  return (
    <Html
      center
      position={[0, -H / 2 - 0.5, 0]}
      portal={portal as React.RefObject<HTMLElement>}
      zIndexRange={[0, 0]}
      pointerEvents="none"
      style={{ pointerEvents: "none" }}
    >
      <span className="whitespace-nowrap text-[13px] font-medium tracking-wide text-fg-3">{children}</span>
    </Html>
  );
}

function Studio({ sweep }: { sweep?: Num }) {
  const strip = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (strip.current) strip.current.position.x = -9 + read(sweep, 0.5) * 18;
  });
  return (
    <Environment resolution={256} frames={sweep === undefined ? 1 : Infinity}>
      <color attach="background" args={["#000"]} />
      {/* broad overhead softbox */}
      <Lightformer form="rect" intensity={3.2} position={[0, 7.5, 1.5]} scale={[18, 8, 1]} target={[0, 0, 0]} />
      {/* side rim strips (accentuates unibody & titanium chamfers + lens bezels) */}
      <Lightformer form="rect" intensity={3.4} position={[-8, 1, 0]} scale={[2.5, 16, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={3.4} position={[8, 1, 0]} scale={[2.5, 16, 1]} target={[0, 0, 0]} />
      {/* wide, soft rear studio wrap so back glass & burgundy metal shade smoothly */}
      <Lightformer form="rect" intensity={2.2} position={[0, 2, -9]} scale={[22, 16, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.8} color="#f5e6e8" position={[-5, 5, -7]} scale={[7, 9, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.8} position={[0, 3, 8]} scale={[12, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.8} color="#6fa8ff" position={[0, -7.5, 0]} scale={[18, 6, 1]} target={[0, 0, 0]} />
      {/* sweeping studio highlight strip */}
      <Lightformer ref={strip} form="rect" intensity={2.8} position={[0, 0, 7]} scale={[0.9, 14, 1]} target={[0, 0, 0]} />
    </Environment>
  );
}

export function Phone3D(props: Phone3DProps) {
  const { screen, fill = 0.82, children, className = "", fallbackClassName = "w-[min(60vw,300px)]", sweep, twin, tablet, desktop, device = "iphone" } = props;
  const soloAndroid = !twin && device === "android";
  // keep the last desktop while it slides away
  const [lastDesktop, setLastDesktop] = useState(desktop ?? null);
  if (desktop && desktop !== lastDesktop) setLastDesktop(desktop);
  // keep the last tablet while it slides away
  const [lastTablet, setLastTablet] = useState(tablet ?? null);
  if (tablet && tablet !== lastTablet) setLastTablet(tablet);
  const wrap = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  // which phone is in front of the pair
  const [flipped, setFlipped] = useState(false);
  // keep the last twin while it slides away
  const [lastTwin, setLastTwin] = useState<Twin | null>(twin ?? null);
  if (twin && twin !== lastTwin) setLastTwin(twin);
  // null until checked on the client; false → the CSS phone instead
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    let ok = false;
    try {
      const c = document.createElement("canvas");
      ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL support is only knowable in the browser
    setWebgl(ok);
  }, []);

  // only render frames while on (or near) screen
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "25% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // contain:paint: without it Chrome paints the 3D screen overlay offset
    // from the canvas inside a sticky parent (by roughly the parent's padding)
    <div ref={wrap} className={`relative [contain:paint] ${className}`}>
      {webgl === false && (
        <div className="flex h-full w-full items-center justify-center">
          <Phone android={soloAndroid} className={fallbackClassName}>{screen}</Phone>
        </div>
      )}
      {webgl && (
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={[1, 2]}
          // near 1 (not 0.1): far more depth precision, so layers 0.002 apart do not flicker on the monitor
          camera={{ fov: 26, near: 1, far: 120, position: [0, 0, 30] }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ position: "absolute", inset: 0 }}
        >
          <ambientLight intensity={0.38} />
          <directionalLight position={[4, 6, 8]} intensity={1.15} />
          <directionalLight position={[-5, 3, -7]} intensity={0.75} />
          <Studio sweep={sweep} />
          <Rig
            p={props}
            fill={fill}
            screenRef={screenRef}
            portal={wrap}
            hasTwin={!!twin}
            soloAndroid={soloAndroid}
            hasTablet={!!tablet}
            tabletNode={lastTablet ? <TabletModel tablet={tablet ?? lastTablet} /> : null}
            hasDesktop={!!desktop}
            desktopNode={lastDesktop ? <MonitorModel desktop={desktop ?? lastDesktop} /> : null}
            flipped={flipped || !!twin?.androidOnly}
            locked={!!twin?.androidOnly}
            // picking the phone at the back brings it forward
            onPick={(which) => setFlipped(which === "galaxy")}
            iphone={soloAndroid ? null : <IPhoneModel screen={screen} screenRef={screenRef} portal={wrap} />}
            galaxy={
              soloAndroid ? (
                <GalaxyModel twin={null} screen={screen} screenRef={screenRef} portal={wrap} />
              ) : lastTwin ? (
                <GalaxyModel twin={twin ?? lastTwin} />
              ) : null
            }
          />
          {children}
          <ContactShadows position={[0, -H / 2 - 0.35, 0]} scale={12} blur={2.8} far={4} opacity={0.55} resolution={256} frames={Infinity} />
        </Canvas>
      )}
    </div>
  );
}

export const PHONE_SIZE = { W, H, D };
