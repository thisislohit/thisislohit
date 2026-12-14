"use client";

import { motion } from "framer-motion";
import { skillGroups } from "@/data/skills";
import { Reveal } from "./Reveal";

// The toolkit as a grid of tiles that rise in one after another.
export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="mx-auto max-w-6xl px-6 py-28 sm:py-40">
      <Reveal className="text-center">
        <p className="text-[17px] font-semibold text-link">Skills</p>
        <h2 id="skills-title" className="mt-2 text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[64px]">
          The toolkit.
        </h2>
      </Reveal>
      <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((g, i) => (
          <motion.li
            key={g.category}
            initial={{ opacity: 0, y: 50, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-8%" }}
            transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className={`rounded-[28px] bg-panel-2/60 p-7 ring-1 ring-line ${i === 0 ? "lg:col-span-2" : ""}`}
          >
            <h3 className="text-[21px] font-semibold tracking-tight">{g.category}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-fg-2">{g.description}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {g.skills.map((s) => (
                <li key={s} className="rounded-full bg-white/[0.07] px-3 py-1 text-[13px] text-fg">
                  {s}
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
