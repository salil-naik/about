import type { Recipe } from "./data";

// Hand-drawn SVG fruit for each flavour base. Kept as code (not images) so they
// stay crisp at any scale and add nothing to page weight.

type Base = Recipe["base"];

export function Fruit({ base, size = 56 }: { base: Base; size?: number }) {
  const F = { Mango, Apple, Pineapple, Raspberry }[base];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label={base} role="img" className="dt-fruit">
      <F />
    </svg>
  );
}

function Shine({ cx, cy, rx = 5, ry = 3, rot = -30 }: { cx: number; cy: number; rx?: number; ry?: number; rot?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity="0.45" transform={`rotate(${rot} ${cx} ${cy})`} />;
}

function Mango() {
  // Long, kidney-shaped body with a red blush on the sun side.
  return (
    <g>
      <defs>
        <linearGradient id="dt-mango" x1="0.1" y1="0.15" x2="0.9" y2="0.95">
          <stop offset="0" stopColor="#ffe25a" />
          <stop offset="0.45" stopColor="#ffab1f" />
          <stop offset="0.8" stopColor="#f2632c" />
          <stop offset="1" stopColor="#d93a2b" />
        </linearGradient>
        <radialGradient id="dt-mango-blush" cx="0.8" cy="0.75" r="0.5">
          <stop offset="0" stopColor="#e8283a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e8283a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="rotate(-28 32 34)">
        <path d="M50 14c2-3 5-4 8-4" stroke="#6b4a2b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M54 11c4-5 9-6 10-5-1 6-6 9-10 5z" fill="#3fae3a" />
        <path
          d="M6 38c-2-9 4-18 14-22 10-4 20-5 28-2 7 3 9 10 6 17-3 7-11 9-17 13-7 4-11 9-19 8-7-1-11-7-12-14z"
          fill="url(#dt-mango)"
        />
        <path
          d="M6 38c-2-9 4-18 14-22 10-4 20-5 28-2 7 3 9 10 6 17-3 7-11 9-17 13-7 4-11 9-19 8-7-1-11-7-12-14z"
          fill="url(#dt-mango-blush)"
        />
        <Shine cx={20} cy={24} rx={8} ry={3} rot={-15} />
      </g>
    </g>
  );
}

function Apple() {
  return (
    <g>
      <defs>
        <radialGradient id="dt-apple" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#e2ff8a" />
          <stop offset="0.5" stopColor="#8ee03c" />
          <stop offset="1" stopColor="#3a9e22" />
        </radialGradient>
      </defs>
      <path d="M32 20c0-6 2-10 5-12" stroke="#6b4a2b" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M36 13c4-5 11-6 14-4-3 6-9 7-14 4z" fill="#2f9e2f" />
      <path
        d="M32 21c-5-4-15-5-20 3-6 10-2 24 6 30 4 3 9 3 14 1 5 2 10 2 14-1 8-6 12-20 6-30-5-8-15-7-20-3z"
        fill="url(#dt-apple)"
      />
      <Shine cx={21} cy={30} rx={5} ry={3} rot={-55} />
    </g>
  );
}

function Pineapple() {
  return (
    <g>
      <defs>
        <radialGradient id="dt-pine" cx="0.35" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#ffe56a" />
          <stop offset="0.55" stopColor="#ffb52a" />
          <stop offset="1" stopColor="#d9771a" />
        </radialGradient>
        <clipPath id="dt-pine-clip">
          <ellipse cx="32" cy="43" rx="14" ry="17" />
        </clipPath>
      </defs>
      <path d="M32 27c-2-8-1-16 0-23 2 7 3 15 0 23z" fill="#4cbf3a" />
      <path d="M31 27c-6-6-9-13-10-20 5 5 9 12 10 20z" fill="#3aa52e" />
      <path d="M33 27c6-6 9-13 10-20-5 5-9 12-10 20z" fill="#3aa52e" />
      <path d="M30 28c-7-2-12-7-15-12 6 2 11 6 15 12z" fill="#2f8f26" />
      <path d="M34 28c7-2 12-7 15-12-6 2-11 6-15 12z" fill="#2f8f26" />
      <ellipse cx="32" cy="43" rx="14" ry="17" fill="url(#dt-pine)" />
      <g clipPath="url(#dt-pine-clip)" stroke="#a85a10" strokeOpacity="0.55" strokeWidth="1.3">
        {[-24, -16, -8, 0, 8, 16, 24].map((o) => (
          <g key={o}>
            <line x1={14 + o} y1="24" x2={50 + o} y2="62" />
            <line x1={50 + o} y1="24" x2={14 + o} y2="62" />
          </g>
        ))}
      </g>
      <Shine cx={25} cy={36} rx={4} ry={2.5} rot={-60} />
    </g>
  );
}

function Raspberry() {
  // Drupelets in rows, widest near the top, tapering to a rounded point.
  const rows: [number, number, number][] = [
    [22, 5, 18],
    [29, 5, 17],
    [36, 4, 14],
    [43, 3, 11],
    [50, 2, 7],
  ];
  const dots = rows.flatMap(([y, n, w]) =>
    Array.from({ length: n }, (_, i) => [32 - w + (i * (2 * w)) / Math.max(1, n - 1) + (n === 1 ? w : 0), y] as const),
  );
  return (
    <g>
      <defs>
        <radialGradient id="dt-rasp" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ff8fb0" />
          <stop offset="0.55" stopColor="#f0386b" />
          <stop offset="1" stopColor="#a8123f" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="36" rx="18" ry="20" fill="#9c103a" />
      {dots.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="5.6" fill="url(#dt-rasp)" />
          <circle cx={x - 1.8} cy={y - 1.8} r="1.3" fill="#fff" opacity="0.55" />
        </g>
      ))}
      <path d="M32 16l-9-4 6 6-8 1 8 2 3 5 3-5 8-2-8-1 6-6z" fill="#3aa52e" />
    </g>
  );
}
