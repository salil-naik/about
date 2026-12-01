import type { CSSProperties } from "react";
import type { Media, Project } from "./data";

// Generative covers. Each project gets a small animated mark until real
// screenshots are dropped in (set `cover` on the project in data.ts).

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function Candles() {
  const r = rng(11);
  let price = 200;
  const bars = Array.from({ length: 17 }, (_, i) => {
    const open = price;
    const close = Math.min(270, Math.max(100, open + (r() - 0.55) * 58));
    price = close;
    const hi = Math.max(64, Math.min(open, close) - 6 - r() * 22);
    const lo = Math.min(298, Math.max(open, close) + 6 + r() * 22);
    return { i, open, close, hi, lo, up: close < open };
  });
  return (
    <svg viewBox="0 0 480 360" aria-hidden>
      <line x1="24" x2="456" y1="302" y2="302" stroke="currentColor" strokeOpacity=".35" />
      {bars.map((b) => {
        const x = 44 + b.i * 24;
        return (
          <g key={b.i} className="pf-bar" style={{ animationDelay: `${b.i * 90}ms` }}>
            <line x1={x} x2={x} y1={b.hi} y2={b.lo} stroke="currentColor" strokeWidth="2" />
            <rect
              x={x - 7}
              y={Math.min(b.open, b.close)}
              width="14"
              height={Math.max(4, Math.abs(b.open - b.close))}
              fill={b.up ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
            />
          </g>
        );
      })}
    </svg>
  );
}

function Routes() {
  const paths = ["M126 180 C 200 66, 280 66, 354 180", "M126 180 L 354 180", "M126 180 C 200 294, 280 294, 354 180"];
  return (
    <svg viewBox="0 0 480 360" aria-hidden>
      {[96, 384].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="180" r="30" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx={cx} cy="180" r="11" fill="currentColor" />
        </g>
      ))}
      {paths.map((d, i) => (
        <g key={d}>
          <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeOpacity=".45" strokeDasharray={i === 1 ? "4 7" : undefined} />
          <circle r="5.5" fill="currentColor">
            <animateMotion dur={`${3 + i * 0.8}s`} begin={`${-i * 1.1}s`} repeatCount="indefinite" path={d} />
          </circle>
        </g>
      ))}
      <g fontFamily="Geist Mono, monospace" fontSize="12" fill="currentColor" textAnchor="middle">
        <text x="96" y="236">EVM</text>
        <text x="384" y="236">SOL · SUI · TRX</text>
      </g>
    </svg>
  );
}

function Cross() {
  return (
    <svg viewBox="0 0 480 360" aria-hidden>
      <g transform="translate(240 182)">
        <circle r="118" fill="none" stroke="currentColor" strokeWidth="6" strokeDasharray="2 15" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="40s" repeatCount="indefinite" />
        </circle>
        <rect x="-15" y="-96" width="30" height="192" rx="7" transform="rotate(45)" fill="currentColor" />
        <rect x="-15" y="-96" width="30" height="192" rx="7" transform="rotate(-45)" fill="currentColor" />
      </g>
    </svg>
  );
}

function Coast() {
  const wave = (y: number) => `M-120 ${y} q30 -14 60 0${" t60 0".repeat(11)}`;
  return (
    <svg viewBox="0 0 480 360" aria-hidden>
      <circle cx="344" cy="112" r="46" fill="currentColor" />
      <g className="pf-drift" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={wave(198 + i * 21)} strokeOpacity={1 - i * 0.12} />
        ))}
      </g>
    </svg>
  );
}

const art: Record<string, () => React.ReactElement> = {
  bungee: Candles,
  widget: Routes,
  tedxgec: Cross,
  "goa-government": Coast,
};

export function Cover({ p, invert, className = "" }: { p: Project; invert?: boolean; className?: string }) {
  const bg = invert ? p.fg : p.bg;
  const fg = invert ? p.bg : p.fg;
  const Art = art[p.slug];
  return (
    <span className={`pf-cv ${className}`} style={{ background: bg, color: fg, "--cv-bg": bg } as CSSProperties}>
      {p.cover ? <img src={p.cover} alt="" loading="lazy" /> : Art ? <Art /> : null}
    </span>
  );
}

/**
 * One screen, framed at its own ratio so nothing is cropped. Wide shots are sized by width,
 * taller ones by height, so either kind sits inside its tile with an even margin.
 */
export function Shot({ m, eager, video }: { m: Media; eager?: boolean; video?: boolean }) {
  // `video` mounts the clip (paused, nothing fetched); whoever shows it starts and stops it.
  const style = { aspectRatio: `${m.w} / ${m.h}`, borderRadius: m.radius } as CSSProperties;
  return (
    <span className="pf-shot" data-tall={m.w / m.h < 1.4 ? "" : undefined} style={style}>
      <img src={m.src} alt="" loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
      {m.video && video ? (
        <video src={m.video} poster={m.src} muted loop playsInline preload="none" />
      ) : null}
    </span>
  );
}

/**
 * A project's lead screen inset on its soft tone, the way it appears in the work preview.
 * `video` mounts the lead clip, if there is one; omit it for a still.
 */
export function Preview({ p, className = "", video }: { p: Project; className?: string; video?: boolean }) {
  const m = p.media?.[0];
  return (
    <span className={`pf-pv ${className}`} style={{ background: p.tone }}>
      {m ? <Shot m={m} video={video} /> : <Cover p={p} />}
    </span>
  );
}
