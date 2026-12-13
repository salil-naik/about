import { useId } from "react";
import { LIQUID, type Recipe } from "./data";

// Today's drink as a glass tumbler: tapered walls, a thick base, a lit
// meniscus, condensation and slow bubbles. Drawn in SVG so it stays crisp.
const W = 40;
const H = 50;
const TOP = 4; // rim
const BASE = 46; // outside bottom
const LEVEL = 15; // liquid surface
// Walls taper from 4..36 at the rim to 8..32 at the base.
const xl = (y: number) => 4 + ((y - TOP) / (BASE - TOP)) * 4;
const xr = (y: number) => W - xl(y);
const BODY = `M4 ${TOP} L36 ${TOP} L32.3 ${BASE - 1.4} Q32 ${BASE} 30.6 ${BASE} L9.4 ${BASE} Q8 ${BASE} 7.7 ${BASE - 1.4} Z`;
const INNER = `M5.2 ${TOP} L34.8 ${TOP} L31.6 ${BASE - 4} L8.4 ${BASE - 4} Z`; // inside the walls, above the thick base

const DROPS: [number, number, number][] = [
  [9, 19, 0.6], [15.5, 18, 0.45], [27, 20.5, 0.55], [31, 25, 0.4], [12, 26, 0.5],
  [22, 24, 0.35], [29, 31, 0.55], [10.5, 33, 0.45], [18, 31.5, 0.4], [25, 36, 0.5], [14, 38, 0.38],
];
const BUBBLES: [number, number][] = [[14, 0], [21, 1.1], [26.5, 2.2], [18, 3]];

export function Glass({ base, size = 120 }: { base: Recipe["base"]; size?: number }) {
  const id = useId().replace(/:/g, "");
  const [top, bottom] = LIQUID[base];
  const url = (k: string) => `url(#${id}-${k})`;
  const lx = xl(LEVEL) + 1.2;
  const rx = xr(LEVEL) - 1.2;

  return (
    <svg className="dt-glass" width={(size * W) / H} height={size} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${base} drink`}>
      <defs>
        <linearGradient id={`${id}-l`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <linearGradient id={`${id}-vol`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="0.28" stopColor="#000" stopOpacity="0" />
          <stop offset="0.72" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="0.03" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`${id}-base`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id={`${id}-sh`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.65" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={top} stopOpacity="0.45" />
          <stop offset="1" stopColor={top} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-in`}>
          <path d={INNER} />
        </clipPath>
      </defs>

      {/* coloured light the drink throws on the table, and a contact shadow */}
      <ellipse cx="20" cy={BASE + 0.6} rx="17" ry="2.4" fill={url("glow")} />
      <ellipse cx="20" cy={BASE + 0.2} rx="13" ry="1.3" fill={url("sh")} />

      <path d={BODY} fill={url("wall")} />
      <g clipPath={url("in")}>
        <rect className="dt-glass-liquid" x="0" y={LEVEL} width={W} height={H} fill={url("l")} />
        <rect x="0" y={LEVEL} width={W} height={H} fill={url("vol")} />
        {BUBBLES.map(([x, d], i) => (
          <circle key={i} className="dt-glass-bubble" cx={x} cy={BASE - 6} r="0.45" style={{ animationDelay: `${d}s` }} />
        ))}
      </g>
      {/* meniscus: the lit surface of the drink */}
      <ellipse cx="20" cy={LEVEL} rx={(rx - lx) / 2} ry="1.3" fill={top} />
      <ellipse cx="20" cy={LEVEL} rx={(rx - lx) / 2} ry="1.3" fill="#fff" opacity="0.3" />
      <ellipse cx="20" cy={LEVEL - 0.2} rx={(rx - lx) / 2 - 2} ry="0.6" fill="#fff" opacity="0.25" />

      {/* thick glass base */}
      <path d={`M8.4 ${BASE - 4} L31.6 ${BASE - 4} L32.3 ${BASE - 1.4} Q32 ${BASE} 30.6 ${BASE} L9.4 ${BASE} Q8 ${BASE} 7.7 ${BASE - 1.4} Z`} fill={url("base")} />

      {/* condensation, only where the cold drink is */}
      {DROPS.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#fff" opacity="0.16" />
          <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.38} fill="#fff" opacity="0.75" />
        </g>
      ))}

      {/* light: a long window streak on the left, a thin one on the right */}
      <path d={`M${xl(8) + 1.6} 8 L${xl(40) + 1.6} 40`} stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />
      <path d={`M${xr(10) - 1.8} 10 L${xr(34) - 1.8} 34`} stroke="#fff" strokeOpacity="0.22" strokeWidth="0.6" strokeLinecap="round" />

      {/* rim and outline */}
      <path d={BODY} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.45" />
      <ellipse cx="20" cy={TOP} rx="16" ry="1.5" fill="#fff" fillOpacity="0.04" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.5" />
    </svg>
  );
}
