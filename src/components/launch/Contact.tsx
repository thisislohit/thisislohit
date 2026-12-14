import { social } from "@/data/social";
import { Reveal } from "./Reveal";

// The closing slide, then a quiet footer.
export function Contact() {
  return (
    <>
      <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden px-6 py-36 text-center sm:py-52">
        <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[60vw] max-h-[700px] w-[60vw] max-w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,113,227,0.28),transparent_65%)]" />
        <div className="relative">
          <Reveal>
            <h2 id="contact-title" className="text-[48px] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-[88px]">
              Let&rsquo;s build
              <br />
              the next one.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-6 max-w-md text-[19px] leading-relaxed text-fg-2">
              Have an app that has to work? I&rsquo;m in Hyderabad, and my inbox is open.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              {social.email && (
                <a href={`mailto:${social.email}`} className="rounded-full bg-blue px-7 py-3 text-[17px] font-medium text-white transition-colors hover:bg-blue-hover">
                  Email me
                </a>
              )}
              {social.links.map((l) => (
                <a key={l.label} href={l.url} target="_blank" rel="noreferrer noopener" className="rounded-full px-5 py-3 text-[17px] text-link ring-1 ring-link/40 transition-colors hover:ring-link">
                  {l.label} ↗
                </a>
              ))}
            </div>
          </Reveal>
          {social.phone && (
            <Reveal delay={0.25}>
              <a href={`tel:${social.phone.replace(/\s+/g, "")}`} className="mt-6 inline-block text-[15px] text-fg-2 hover:text-fg">
                {social.phone}
              </a>
            </Reveal>
          )}
        </div>
      </section>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-[12px] text-fg-3 sm:flex-row">
          <span>© {new Date().getFullYear()} Lohit Satya Sai Kuntamukkala</span>
          <span>Flutter Engineer · Hyderabad</span>
        </div>
      </footer>
    </>
  );
}
