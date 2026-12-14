import type { AppShowcase } from "@/data/apps";

// "App Store" / "Google Play" pills, shown only for apps with store links.
// `decorative` is for copies inside aria-hidden scenes: kept out of the tab order.
export function StoreButtons({ app, decorative = false }: { app: AppShowcase; decorative?: boolean }) {
  const links = [
    app.store?.appStore && { label: "App Store", href: app.store.appStore },
    app.store?.playStore && { label: "Google Play", href: app.store.playStore },
  ].filter(Boolean) as { label: string; href: string }[];
  if (!links.length) return null;

  return (
    <div className="flex flex-wrap gap-3">
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noreferrer noopener"
          tabIndex={decorative ? -1 : undefined}
          className="rounded-full border border-white/25 px-4 py-1.5 text-[14px] text-fg transition-colors hover:border-white/60"
        >
          {l.label} ↗
        </a>
      ))}
    </div>
  );
}
