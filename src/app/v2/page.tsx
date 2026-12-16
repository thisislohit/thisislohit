import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { V2Page } from "@/components/v2/V2Page";

const sans = Geist({ subsets: ["latin"], variable: "--font-v2-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-serif", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Lohit 2.0 · Agentic engineering",
  description:
    "My own products, built with AI agents: PotatoPOS, Potato Master, Vizlearn AR (Unity 3D and AR) and live websites, in Flutter, Unity, Swift, React, Node.js, SQL and Docker.",
  alternates: { canonical: "/v2" },
};

export default function Page() {
  return (
    <div
      className={`${sans.variable} ${serif.variable} ${mono.variable} min-h-svh bg-[#0e0e0f] font-[family-name:var(--font-v2-sans)] text-[#ededed] antialiased`}
    >
      <V2Page />
    </div>
  );
}
