"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { social } from "@/data/social";
import { v2More, v2Projects, v2Sites, v2Stack, v2Steps, type V2Project, type V2Site } from "@/data/v2";
import { Vizlearn } from "./Vizlearn";
import { RED, enter, hairline, mono, panel, serif, t1, t2, t3, wrap } from "./studio";

// Lohit 2.0: own products, built with AI agents. A quiet studio page:
// an index of the work, then one case per product with a large image.
export function V2Page() {
  return (
    <>
      <Hero />
      <Case project={v2Projects[0]} index={1}>
        <PotatoPosVisual project={v2Projects[0]} />
      </Case>
      <Case project={v2Projects[1]} index={2}>
        <Shots shots={v2Projects[1].shots ?? []} alt="Potato Master" />
      </Case>
      <Vizlearn index={3} />
      <Sites />
      <More />
      <HowIWork />
      <Stack />
      <Contact />
    </>
  );
}

const INDEX = [
  { n: "01", name: "PotatoPOS", kind: "Restaurant platform", href: "#potatopos" },
  { n: "02", name: "Potato Master", kind: "Restaurant operations", href: "#potato-master" },
  { n: "03", name: "Vizlearn AR", kind: "3D and AR books", href: "#vizlearn" },
  { n: "04", name: "Websites", kind: "Three live sites", href: "#websites" },
  { n: "05", name: "Also built", kind: "iPhone, macOS and web", href: "#more" },
];

const primaryBtn =
  "inline-flex h-12 items-center rounded-[10px] bg-[#ededed] px-5 text-[15px] font-medium text-[#141415] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] transition-colors duration-150 hover:bg-white";

function Hero() {
  return (
    <section id="top" aria-labelledby="v2-title" className={`${wrap} pb-8 pt-36 sm:pb-12 sm:pt-44`}>
      <motion.div {...enter()} className="grid gap-16 lg:grid-cols-[1.15fr_1fr] lg:gap-24">
        <div>
          <p className={`${mono} text-[12px] ${t3}`}>Lohit 2.0 · own products</p>
          <h1 id="v2-title" className={`${serif} mt-6 text-[52px] leading-[1.02] tracking-[-0.02em] ${t1} sm:text-[84px]`}>
            Agentic engineering<span style={{ color: RED }}>.</span>
          </h1>
          <p className={`mt-6 max-w-[34rem] text-[18px] leading-[30px] ${t2}`}>
            Products I design and ship end to end, with AI agents writing most of the code while I own the architecture,
            the review and the release.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <a href="#potatopos" className={primaryBtn}>
              See the work
            </a>
            <a href="#contact" className={`text-[15px] ${t2} transition-colors duration-150 hover:text-[#ededed]`}>
              Get in touch
            </a>
          </div>
        </div>

        {/* the index of the work: the studio's table of contents */}
        <nav aria-label="Work on this page" className="self-end">
          <p className={`${mono} text-[12px] ${t3}`}>Index</p>
          <ol className={`mt-4 border-t ${hairline}`}>
            {INDEX.map((r) => (
              <li key={r.n} className={`border-b ${hairline}`}>
                <a href={r.href} className="group grid grid-cols-[40px_1fr_auto] items-baseline gap-4 py-4">
                  <span className={`${mono} text-[12px] tabular-nums ${t3}`}>{r.n}</span>
                  <span className={`text-[16px] ${t1}`}>{r.name}</span>
                  <span className={`text-[14px] ${t3} transition-colors duration-150 group-hover:text-[#ededed]`}>{r.kind}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </motion.div>
    </section>
  );
}

/** a case study: number and name, a large image, then the facts */
function Case({ project, index, children }: { project: V2Project; index: number; children: React.ReactNode }) {
  return (
    <section id={project.id} aria-labelledby={`${project.id}-title`} className={`${wrap} scroll-mt-20 py-24 sm:py-32`}>
      <CaseHeader n={index} name={project.name} by={project.by} />
      <motion.div {...enter()} className={`${panel} mt-8 overflow-hidden`}>
        {children}
      </motion.div>
      <CaseFacts id={project.id} headline={project.headline} summary={project.summary} points={project.points} stack={project.stack} />
    </section>
  );
}

export function CaseHeader({ n, name, by }: { n: number; name: string; by?: string }) {
  return (
    <div className={`flex items-baseline justify-between gap-6 border-t ${hairline} pt-6`}>
      <div className="flex items-baseline gap-6">
        <span className={`${mono} text-[12px] tabular-nums ${t3}`}>{String(n).padStart(2, "0")}</span>
        <p className={`${serif} text-[32px] leading-none ${t1} sm:text-[44px]`}>{name}</p>
      </div>
      {by && <p className={`hidden text-[14px] sm:block ${t3}`}>{by}</p>}
    </div>
  );
}

export function CaseFacts({
  id,
  headline,
  summary,
  points,
  stack,
  extra,
}: {
  id: string;
  headline: string;
  summary: string;
  points: string[];
  stack: string[];
  extra?: React.ReactNode;
}) {
  return (
    <motion.div {...enter()} className="mt-12 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-24">
      <div>
        <h2 id={`${id}-title`} className={`${serif} text-[32px] leading-[1.1] tracking-[-0.01em] ${t1} sm:text-[40px]`}>
          {headline}
        </h2>
        <p className={`mt-6 max-w-[36rem] text-[16px] leading-[26px] ${t2}`}>{summary}</p>
        {extra}
      </div>
      <dl className={`grid content-start gap-6 border-t ${hairline} pt-6 text-[15px]`}>
        <div className="grid grid-cols-[80px_1fr] gap-4">
          <dt className={`${mono} pt-[3px] text-[12px] ${t3}`}>Built</dt>
          <dd>
            <ul className="space-y-2">
              {points.map((p) => (
                <li key={p} className={t1}>
                  {p}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div className="grid grid-cols-[80px_1fr] gap-4">
          <dt className={`${mono} pt-[3px] text-[12px] ${t3}`}>Stack</dt>
          <dd className={t2}>{stack.join(", ")}</dd>
        </div>
      </dl>
    </motion.div>
  );
}

/** six apps on one API: the system as a small diagram, with the real app icons */
function PotatoPosVisual({ project }: { project: V2Project }) {
  const icons = project.icons ?? [];
  return (
    <div className="px-6 py-16 sm:px-16 sm:py-24">
      <ul className="grid grid-cols-3 gap-x-6 gap-y-10 sm:grid-cols-5">
        {icons.map((ic, i) => (
          <motion.li key={ic.label} {...enter(i)} className="flex flex-col items-center gap-4">
            <Image src={ic.src} alt="" width={96} height={96} className="h-16 w-16 rounded-[16px] sm:h-24 sm:w-24 sm:rounded-[22px]" />
            <span className={`text-[14px] ${t2}`}>{ic.label}</span>
          </motion.li>
        ))}
      </ul>
      {/* every app talks to the same backend */}
      <div aria-hidden="true" className="mx-auto mt-8 hidden h-16 w-[80%] sm:block">
        <svg viewBox="0 0 800 64" preserveAspectRatio="none" className="h-full w-full">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${i * 200} 0 C ${i * 200} 40, 400 24, 400 64`} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      </div>
      <div className="mt-10 flex justify-center sm:mt-0">
        <p className={`inline-flex items-center gap-3 rounded-[10px] bg-[#1e1e20] px-4 py-3 ring-1 ring-white/[0.08] ${mono} text-[13px] ${t1}`}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: RED }} />
          NestJS API · PostgreSQL 17 · Docker
        </p>
      </div>
    </div>
  );
}

/** portrait screenshots set side by side on the panel */
export function Shots({ shots, alt }: { shots: string[]; alt: string }) {
  return (
    <div className="flex justify-center gap-4 px-6 py-12 sm:gap-8 sm:px-16 sm:py-20">
      {shots.map((s, i) => (
        <motion.div
          key={s}
          {...enter(i)}
          className="relative aspect-[600/1299] w-[30%] max-w-[240px] overflow-hidden rounded-[16px] ring-1 ring-white/[0.08] sm:rounded-[28px]"
        >
          <Image src={s} alt={`${alt}, screen ${i + 1}`} fill sizes="(min-width: 640px) 240px, 30vw" className="object-cover object-top" />
        </motion.div>
      ))}
    </div>
  );
}

function Sites() {
  const [first, ...rest] = v2Sites;
  return (
    <section id="websites" aria-labelledby="websites-title" className={`${wrap} scroll-mt-20 py-24 sm:py-32`}>
      <CaseHeader n={4} name="Websites" />
      <h2 id="websites-title" className="sr-only">
        Websites
      </h2>
      <div className="mt-8 grid gap-x-8 gap-y-16 md:grid-cols-2">
        <div className="md:col-span-2">
          <SiteCard site={first} large />
        </div>
        {rest.map((s, i) => (
          <SiteCard key={s.url} site={s} i={i + 1} />
        ))}
      </div>
    </section>
  );
}

function SiteCard({ site, large = false, i = 0 }: { site: V2Site; large?: boolean; i?: number }) {
  const host = new URL(site.url).hostname.replace(/^www\./, "");
  return (
    <motion.article {...enter(i)}>
      <div className={`${panel} overflow-hidden`}>
        <div className={`flex h-10 items-center gap-2 border-b ${hairline} px-4`}>
          {[0, 1, 2].map((d) => (
            <span key={d} className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
          ))}
          <span className={`${mono} ml-3 text-[12px] ${t3}`}>{host}</span>
        </div>
        <div className="relative aspect-[1280/800]">
          <Image
            src={site.image}
            alt={`${site.name} home page`}
            fill
            sizes={large ? "(min-width: 1200px) 1140px, 100vw" : "(min-width: 768px) 560px, 100vw"}
            className="object-cover object-top"
          />
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8">
        <div>
          <h3 className={`text-[18px] font-medium ${t1}`}>{site.name}</h3>
          <p className={`mt-2 max-w-[34rem] text-[15px] leading-[24px] ${t2}`}>{site.summary}</p>
          <p className={`${mono} mt-3 text-[12px] ${t3}`}>{site.stack.join(" · ")}</p>
        </div>
        <a
          href={site.url}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`${site.name}, open the live site`}
          className={`inline-flex items-center gap-2 whitespace-nowrap text-[14px] ${t1} transition-colors duration-150 hover:text-white`}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: RED }} />
          {host} ↗
        </a>
      </div>
    </motion.article>
  );
}

function More() {
  return (
    <section id="more" aria-labelledby="more-title" className={`${wrap} scroll-mt-20 py-24 sm:py-32`}>
      <CaseHeader n={5} name="Also built" />
      <h2 id="more-title" className="sr-only">
        Also built
      </h2>
      <ul className="mt-8">
        {v2More.map((m, i) => (
          <motion.li key={m.name} {...enter(i)} className={`grid gap-2 border-b ${hairline} py-6 md:grid-cols-[200px_80px_1fr_220px] md:gap-8`}>
            <h3 className={`text-[16px] font-medium ${t1}`}>{m.name}</h3>
            <p className={`${mono} text-[12px] md:pt-[3px] ${t3}`}>{m.platform}</p>
            <p className={`text-[15px] leading-[24px] ${t2}`}>{m.summary}</p>
            <p className={`text-[14px] leading-[22px] ${t3}`}>{m.stack.join(", ")}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function HowIWork() {
  return (
    <section aria-labelledby="how-title" className={`${wrap} py-24 sm:py-32`}>
      <div className={`border-t ${hairline} pt-6`}>
        <h2 id="how-title" className={`${serif} text-[32px] leading-[1.1] ${t1} sm:text-[44px]`}>
          How I build now
        </h2>
        <p className={`mt-4 max-w-[36rem] text-[16px] leading-[26px] ${t2}`}>
          Agents write most of the code. I decide what gets built, review every change and own what ships.
        </p>
      </div>
      <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {v2Steps.map((s, i) => (
          <motion.li key={s.title} {...enter(i)}>
            <span className={`${mono} text-[12px] tabular-nums ${t3}`}>{String(i + 1).padStart(2, "0")}</span>
            <h3 className={`mt-4 text-[16px] font-medium ${t1}`}>{s.title}</h3>
            <p className={`mt-2 text-[15px] leading-[24px] ${t2}`}>{s.text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

function Stack() {
  return (
    <section aria-labelledby="stack-title" className={`${wrap} py-24 sm:py-32`}>
      <div className={`border-t ${hairline} pt-6`}>
        <h2 id="stack-title" className={`${serif} text-[32px] leading-[1.1] ${t1} sm:text-[44px]`}>
          Stack
        </h2>
      </div>
      <dl className="mt-10">
        {v2Stack.map((g) => (
          <div key={g.group} className={`grid gap-2 border-b ${hairline} py-5 sm:grid-cols-[200px_1fr] sm:gap-8`}>
            <dt className={`text-[15px] ${t3}`}>{g.group}</dt>
            <dd className={`text-[16px] leading-[26px] ${t1}`}>{g.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Contact() {
  return (
    <>
      <section id="contact" aria-labelledby="contact-title" className={`${wrap} scroll-mt-20 py-32 sm:py-48`}>
        <motion.div {...enter()} className={`border-t ${hairline} pt-6`}>
          <h2 id="contact-title" className={`${serif} max-w-[44rem] text-[44px] leading-[1.04] tracking-[-0.02em] ${t1} sm:text-[72px]`}>
            Have something to build<span style={{ color: RED }}>?</span>
          </h2>
          <p className={`mt-6 max-w-[32rem] text-[18px] leading-[30px] ${t2}`}>I&rsquo;m in Hyderabad and my inbox is open.</p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            {social.email && (
              <a href={`mailto:${social.email}`} className={primaryBtn}>
                Email me
              </a>
            )}
            {social.links.map((l) => (
              <a key={l.label} href={l.url} target="_blank" rel="noreferrer noopener" className={`text-[15px] ${t2} transition-colors duration-150 hover:text-[#ededed]`}>
                {l.label} ↗
              </a>
            ))}
          </div>
        </motion.div>
      </section>
      <footer className={`border-t ${hairline}`}>
        <div className={`${wrap} flex flex-col justify-between gap-2 py-6 text-[12px] sm:flex-row ${t3}`}>
          <span>© {new Date().getFullYear()} Kuntamukkala Lohit Satya Sai</span>
          <span className={mono}>2.0 · built with Claude Code</span>
        </div>
      </footer>
    </>
  );
}
