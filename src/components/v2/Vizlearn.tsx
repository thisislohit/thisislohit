"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArDemo } from "./ArDemo";
import { CaseFacts, CaseHeader } from "./V2Page";
import { RED, enter, hairline, mono, panel, t1, t2, t3, wrap } from "./studio";

const MODES = [
  {
    title: "Interactive 3D books",
    text: "Story pages are live 3D scenes, narrated, that you rotate 360° and zoom into.",
  },
  {
    title: "AR with physical books",
    text: "Point the camera at a printed book and its 3D models stand up on the page.",
  },
  {
    title: "Hologram mode for schools",
    text: "The same models projected onto a classroom hologram fan, sent from the app.",
  },
];

const LEAD = [
  "/v2/vizlearn-modes.jpg",
  "/v2/vizlearn-mythology.jpg",
  "/v2/vizlearn-hanuman.jpg",
  "/v2/vizlearn-elephant.jpg",
];

const STORES = [
  { label: "App Store", href: "https://apps.apple.com/app/id6759319125" },
  {
    label: "Google Play",
    href: "https://play.google.com/store/apps/details?id=com.vizlearn.school",
  },
];

// Vizlearn AR: the real app, the facts, the three ways to learn, then the
// AR moment drawn live in 3D.
export function Vizlearn({ index }: { index: number }) {
  return (
    <section
      id="vizlearn"
      aria-labelledby="vizlearn-title"
      className="scroll-mt-20 py-24 sm:py-32"
    >
      <div className={wrap}>
        <CaseHeader
          n={index}
          name="Vizlearn AR"
          by="Learning app for children and schools"
        />

        <motion.div {...enter()} className={`${panel} mt-8 overflow-hidden`}>
          <div className="grid grid-cols-2 gap-4 px-6 py-12 sm:grid-cols-4 sm:gap-8 sm:px-12 sm:py-20">
            {LEAD.map((s, i) => (
              <motion.div
                key={s}
                {...enter(i)}
                className="relative aspect-[600/1298] overflow-hidden rounded-[16px] ring-1 ring-white/[0.08] sm:rounded-[24px]"
              >
                <Image
                  src={s}
                  alt={`Vizlearn AR, screen ${i + 1}`}
                  fill
                  sizes="(min-width: 640px) 240px, 45vw"
                  className="object-cover object-top"
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        <CaseFacts
          id="vizlearn"
          headline="Books that come alive in 3D"
          summary="Flutter on the outside, a full Unity engine inside. Children read narrated 3D books, scan printed pages in AR, and schools project the same models as holograms."
          points={[
            "Unity 6 embedded in Flutter, iOS and Android",
            "3D asset bundles downloaded per topic",
            "EasyAR marker tracking on printed books",
            "Topic store with Razorpay checkout",
            "Node.js API and admin panel",
          ]}
          stack={[
            "Flutter",
            "Unity 6",
            "C#",
            "EasyAR",
            "Node.js",
            "TypeScript",
            "PostgreSQL",
            "Firebase",
          ]}
          extra={
            <div className="mt-8 flex flex-wrap gap-6">
              {STORES.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={`inline-flex items-center gap-2 text-[14px] ${t1} transition-colors duration-150 hover:text-white`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: RED }}
                  />
                  {s.label} ↗
                </a>
              ))}
            </div>
          }
        />

        <ol
          className={`mt-16 grid gap-8 border-t ${hairline} pt-8 sm:grid-cols-3`}
        >
          {MODES.map((m, i) => (
            <motion.li key={m.title} {...enter(i)}>
              <span className={`${mono} text-[12px] ${t3}`}>Mode {i + 1}</span>
              <h3 className={`mt-3 text-[16px] font-medium ${t1}`}>
                {m.title}
              </h3>
              <p className={`mt-2 text-[15px] leading-[24px] ${t2}`}>
                {m.text}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
      <div className="mt-16">
        <ArDemo />
      </div>
    </section>
  );
}
