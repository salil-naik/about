import { useEffect, useRef, useState } from "react";
import { METRICS } from "../data";

// Five-segment rings that mirror the 5-step bars in the check-in sheet.
// A self-rating out of 5 isn't a percentage, so the ring is counted, not filled.

const SIZE = 64;
const STROKE = 6;
const R = (SIZE - STROKE) / 2;
const C = SIZE / 2;
const STEPS = 5;
const GAP = 16; // degrees between segments (round caps eat into this)

// Rough 7-day average per metric, for the "vs your week" line.
const WEEK_AVG = [3, 3, 3, 4];

function arc(i: number) {
  const span = 360 / STEPS;
  const a0 = ((i * span + GAP / 2 - 90) * Math.PI) / 180;
  const a1 = (((i + 1) * span - GAP / 2 - 90) * Math.PI) / 180;
  const p = (a: number) => `${C + R * Math.cos(a)},${C + R * Math.sin(a)}`;
  return `M${p(a0)} A${R},${R} 0 0 1 ${p(a1)}`;
}
const ARCS = Array.from({ length: STEPS }, (_, i) => arc(i));

export function Rings({ scores, label }: { scores: number[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);

  // Fill when the rings scroll into view. The parent remounts this component
  // after each check-in, so new answers fill in again from empty.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLit(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="dt-rings-block" ref={ref}>
      <p className="dt-rings-label">{label}</p>
      <div className="dt-rings">
        {METRICS.map((m, r) => {
          const v = scores[r];
          const d = v - WEEK_AVG[r];
          return (
            <div key={m.key} className="dt-ring" style={{ ["--c" as string]: m.color }}>
              <div className="dt-ring-art">
                <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden>
                  {ARCS.map((d, i) => (
                    <path
                      key={i}
                      d={d}
                      className={`dt-ring-seg ${lit && i < v ? "is-on" : ""}`}
                      style={{ transitionDelay: lit ? `${r * 140 + i * 90}ms` : "0ms" }}
                    />
                  ))}
                </svg>
                <span className={`dt-ring-val ${lit ? "is-on" : ""}`} style={{ transitionDelay: `${r * 140 + v * 90}ms` }}>
                  {v}
                </span>
              </div>
              <span className="dt-ring-name">
                <m.icon size={11} strokeWidth={2.6} style={{ color: m.color }} />
                {m.label}
              </span>
              <span className={`dt-ring-delta ${d > 0 ? "is-up" : d < 0 ? "is-down" : ""}`}>
                {d > 0 ? `↑ ${d}` : d < 0 ? `↓ ${-d}` : "–"} <small>vs week</small>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
