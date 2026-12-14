import type { CSSProperties, ReactNode } from "react";

// The no-WebGL fallback, drawn in CSS (no vendor artwork or logos): titanium-ish
// frame, black bezel, Dynamic Island or center punch-hole, side buttons. Size it
// with a width class; the screen is a size container, so anything inside can
// scale with `cqw` units.
export function Phone({
  children,
  className = "",
  style,
  android = false,
}: {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  android?: boolean;
}) {
  return (
    <div
      className={`relative aspect-[71.5/149.6] shrink-0 p-[3.4%] ${className}`}
      style={{
        borderRadius: android ? "7.5% / 3.6%" : "15% / 7%",
        background: "linear-gradient(140deg, #5a5a5f 0%, #2a2a2d 22%, #161618 55%, #3a3a3e 100%)",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14), inset 0 0 0 3px #0b0b0c, 0 50px 100px -30px rgba(0,0,0,0.9)",
        ...style,
      }}
    >
      {/* side buttons */}
      {android ? (
        <>
          <span aria-hidden="true" className="absolute -right-[1.4%] top-[22%] h-[11%] w-[1.6%] rounded-r-sm bg-[#4a4a50]" />
          <span aria-hidden="true" className="absolute -right-[1.4%] top-[36%] h-[7%] w-[1.6%] rounded-r-sm bg-[#4a4a50]" />
        </>
      ) : (
        <>
          <span aria-hidden="true" className="absolute -left-[1.4%] top-[20%] h-[6%] w-[1.6%] rounded-l-sm bg-[#3a3a3e]" />
          <span aria-hidden="true" className="absolute -left-[1.4%] top-[29%] h-[10%] w-[1.6%] rounded-l-sm bg-[#3a3a3e]" />
          <span aria-hidden="true" className="absolute -right-[1.4%] top-[25%] h-[13%] w-[1.6%] rounded-r-sm bg-[#3a3a3e]" />
        </>
      )}
      <div
        className="relative h-full w-full overflow-hidden bg-black [container-type:inline-size]"
        style={{ borderRadius: android ? "5.2% / 2.5%" : "12% / 5.6%" }}
      >
        {children}
        {android ? (
          <span aria-hidden="true" className="absolute left-1/2 top-[2.1%] z-20 aspect-square w-[4.4%] -translate-x-1/2 rounded-full bg-black" />
        ) : (
          <span aria-hidden="true" className="absolute left-1/2 top-[1.25%] z-20 h-[4.2%] w-[31%] -translate-x-1/2 rounded-full bg-black" />
        )}
      </div>
    </div>
  );
}
