"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CORE_SAMPLE_STRATA } from "@/lib/materials";

// Scroll-driven "Core Sample" hero. As the visitor drills down the page,
// a quarry cross-section reveals its six strata in sequence while a
// JetBrains Mono depth counter tracks the bit. Static full reveal under
// prefers-reduced-motion.
const MAX_DEPTH = 60; // meters — matches CORE_SAMPLE_STRATA depthEnd

export default function CoreSampleHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [depth, setDepth] = useState(0);

  useEffect(() => {
    let raf = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => {
      raf = 0;
      // Reduced motion: skip the drill animation entirely — full static reveal.
      if (reduceMotion) {
        setDepth(MAX_DEPTH);
        return;
      }
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      setDepth(Math.round(progress * MAX_DEPTH));
    };
    // Initial run goes through rAF so state isn't set synchronously inside
    // the effect body (react-hooks/set-state-in-effect).
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[240vh]" aria-label="Bhaiya Material introduction">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="construction-grid absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:gap-8 lg:px-8">
          {/* Copy + drill telemetry */}
          <div className="lg:col-span-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-mat-sand">
              Bhaiya Material · Kadru, Ranchi
            </p>
            <h1 className="mt-4 font-display text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground sm:text-7xl lg:text-8xl">
              Every material
              <br />
              has a layer.
              <br />
              <span className="text-mat-sand">We mine them all.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Six materials, quarried in layers and priced by the day. No hidden
              costs, no middle-men — browse today&apos;s rates and get delivery
              to your site anywhere reachable from Kadru.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="/materials"
                className="rounded-sm bg-primary px-8 py-4 font-display text-xl font-bold uppercase tracking-wide text-background transition-colors hover:bg-primary-hover"
              >
                Today&apos;s Rates
              </Link>
              <a
                href="tel:9939452386"
                className="font-mono text-sm font-semibold text-foreground transition-colors hover:text-mat-sand"
              >
                CALL 9939452386
              </a>
            </div>

            {/* Depth counter */}
            <div className="mt-14 inline-flex items-baseline gap-3 border border-border bg-surface/70 px-5 py-3">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">Drill depth</span>
              <span className="font-mono text-4xl font-bold tabular-nums text-mat-dust" aria-live="off">
                {String(depth).padStart(2, "0")}
                <span className="text-lg text-muted"> m</span>
              </span>
            </div>
          </div>

          {/* Core sample column */}
          <div className="hidden lg:col-span-2 lg:block" aria-hidden="true">
            <CoreSampleColumn depth={depth} />
          </div>
        </div>
      </div>
    </section>
  );
}

function CoreSampleColumn({ depth }: { depth: number }) {
  return (
    <div className="relative mx-auto w-72 xl:w-80">
      {/* Column frame */}
      <div className="absolute -left-4 top-0 bottom-0 w-px bg-border" />
      <div className="absolute -right-4 top-0 bottom-0 w-px bg-border" />

      {/* Drill bit line at current depth */}
      <div
        className="absolute -left-6 right-auto z-10 h-px w-[calc(100%+24px)] bg-mat-sand shadow-[0_0_12px_rgba(199,154,91,0.7)] transition-none"
        style={{ top: `${(depth / MAX_DEPTH) * 100}%` }}
      >
        <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-mat-sand" />
      </div>

      {/* Strata */}
      <div className="flex flex-col border border-border bg-surface shadow-2xl">
        {CORE_SAMPLE_STRATA.map((stratum) => {
          const span = stratum.depthEnd - stratum.depthStart;
          const revealed = Math.min(1, Math.max(0, (depth - stratum.depthStart) / span));
          const reached = revealed > 0;
          return (
            <div
              key={stratum.token}
              className="relative overflow-hidden"
              style={{ height: `${(span / MAX_DEPTH) * 480}px` }}
            >
              {/* Unreached ghost layer */}
              <div
                className="absolute inset-0 opacity-[0.07]"
                style={{ backgroundColor: stratum.color }}
              />
              {/* Revealed layer grows downward as the bit advances */}
              <div
                className="absolute inset-x-0 top-0 transition-none"
                style={{
                  height: `${revealed * 100}%`,
                  backgroundColor: stratum.color,
                  opacity: reached ? 0.92 : 0,
                }}
              >
                {/* Grain texture via repeating gradient */}
                <div
                  className="h-full w-full mix-blend-overlay"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(115deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 1px, transparent 1px, transparent 7px)",
                  }}
                />
              </div>
              {/* Label once fully entered */}
              <div
                className={`absolute inset-y-0 left-4 flex flex-col justify-center transition-opacity duration-300 ${
                  revealed >= 0.35 ? "opacity-100" : "opacity-0"
                }`}
              >
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${
                    stratum.token === "dust" || stratum.token === "sand" || stratum.token === "cement"
                      ? "text-background/80"
                      : "text-foreground/85"
                  }`}
                >
                  {stratum.name}
                </span>
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    stratum.token === "dust" || stratum.token === "sand" || stratum.token === "cement"
                      ? "text-background/60"
                      : "text-foreground/55"
                  }`}
                >
                  {stratum.depthStart}–{stratum.depthEnd} m
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-widest text-muted">
        Core sample · Kadru formation
      </p>
    </div>
  );
}
