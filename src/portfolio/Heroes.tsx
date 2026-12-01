import { useEffect, useRef, useState, type RefObject } from "react";
import { Cover } from "./covers";
import { all } from "./data";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Each phrase borrows the (deepened, so it reads on paper) colour of a project it points at. */
const phrases = [
  { t: "trading terminals", c: "#5C8A00" },
  { t: "open-source widgets", c: "#6A55E8" },
  { t: "interfaces for crypto", c: "#13867A" },
  { t: "things that should exist", c: "#E0502A" },
];

function RollingWord() {
  // The first phrase is repeated at the end; after sliding onto the copy we snap back to the
  // real first item with no transition, so the loop never visibly rewinds.
  const items = [...phrases, phrases[0]];
  const [i, setI] = useState(0);
  const [snap, setSnap] = useState(false);

  useEffect(() => {
    if (calm()) return;
    const id = window.setInterval(() => setI((n) => (n >= phrases.length ? n : n + 1)), 2800);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (i !== phrases.length) return;
    const t = window.setTimeout(() => {
      setSnap(true);
      setI(0);
    }, 1000);
    return () => window.clearTimeout(t);
  }, [i]);

  useEffect(() => {
    if (!snap) return;
    const t = window.setTimeout(() => setSnap(false), 80);
    return () => window.clearTimeout(t);
  }, [snap]);

  return (
    <span className="pf-roll" aria-live="off">
      <span
        className={`pf-roll-track${snap ? " is-snap" : ""}`}
        style={{ transform: `translateY(${(-i * 100) / items.length}%)` }}
      >
        {items.map((p, k) => (
          <span key={k} aria-hidden={k !== i} style={{ color: p.c }}>
            {p.t}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Covers behave like the tail of a flame. The newest one rides the cursor at full size; every
 * older card is drawn where the cursor *was* a moment ago (the further back, the older), so the
 * tail stretches along your path. As a card ages it shrinks hard, lifts, sways, flickers and dims,
 * ending as a spark. If you stop, the tail slides back onto the cursor and burns out there.
 * Each project owns one card that is re-used. Without a mouse (touch, or before the first move)
 * a ghost cursor drifts through the hero and leaves the tail itself.
 */
const LIFE = 2500; // ms
const POOL = 26; // cards in flight at once (projects repeat)
const EMIT_EVERY = 105; // ms between new cards while the cursor moves
const LAG = 1300; // how far back along the path the oldest card sits, ms
const HISTORY = 3600; // ms of cursor path kept

const easeOutCubic = (u: number) => 1 - (1 - u) ** 3;
const easeInOut = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));

/** big flare at birth, then a taper that ends at half size */
function lifeScale(t: number) {
  if (t < 0.09) return 0.5 + 0.62 * easeOutCubic(t / 0.09);
  if (t < 0.18) return 1.12 - 0.12 * easeInOut((t - 0.09) / 0.09);
  return 1 - 0.5 * clamp01((t - 0.18) / 0.82) ** 0.9; // ends at half size, not a speck
}
function lifeOpacity(t: number) {
  const rise = clamp01(t / 0.07);
  const dim = 1 - 0.22 * t; // barely dims, so overlapping cards stay clean
  const end = t > 0.82 ? (1 - (t - 0.82) / 0.18) ** 1.5 : 1; // then a quick finish
  return rise * dim * end;
}

type Pt = { t: number; x: number; y: number };
type Card = {
  el: HTMLDivElement;
  cap: HTMLElement | null;
  born: number;
  rot: number;
  phase: number;
  capO: number;
};

/** where the cursor was at time `at` (linear between recorded samples) */
function pathAt(path: Pt[], at: number): Pt {
  if (at >= path[path.length - 1].t) return path[path.length - 1];
  for (let i = path.length - 1; i > 0; i--) {
    if (path[i - 1].t <= at) {
      const a = path[i - 1];
      const b = path[i];
      const k = (at - a.t) / Math.max(1, b.t - a.t);
      return { t: at, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
  }
  return path[0];
}

function Trail({ heroRef }: { heroRef: RefObject<HTMLElement | null> }) {
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const hero = heroRef.current;
    const els = cards.current.filter(Boolean) as HTMLDivElement[];
    if (!hero || !els.length) return;

    if (calm()) {
      // A still arrangement instead of motion.
      const b = hero.getBoundingClientRect();
      els.slice(0, 5).forEach((el, k) => {
        const x = b.width * (0.52 + k * 0.085);
        const y = b.height * (0.32 + (k % 2) * 0.16);
        el.style.transform = `translate3d(${x}px,${y}px,0) rotate(${k % 2 ? 5 : -6}deg) scale(${1 - k * 0.12})`;
        el.style.opacity = "0.95";
      });
      return;
    }

    els.forEach((el) => el.querySelectorAll("svg").forEach((s) => s.pauseAnimations?.()));

    const cs: Card[] = els.map((el, i) => ({
      el,
      cap: el.querySelector<HTMLElement>(".pf-tcap"),
      born: -1,
      rot: 0,
      phase: i * 1.7,
      capO: 0,
    }));
    const path: Pt[] = [];
    let cx = 0;
    let cy = 0;
    let lastX = -1e4;
    let lastY = -1e4;
    let lastEmit = 0;
    let n = 0;
    let z = 1;
    let head: Card | null = null;
    let usingMouse = false;
    let visible = true;
    let id = 0;
    const t0 = performance.now();
    let prev = t0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const b = hero.getBoundingClientRect();
      if (e.clientY < b.top || e.clientY > b.bottom) return;
      usingMouse = true;
      hero.dataset.moved = "";
      cx = e.clientX - b.left;
      cy = e.clientY - b.top;
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(hero);

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!visible) return;

      const b = hero.getBoundingClientRect();
      if (!usingMouse) {
        const t = now - t0;
        cx = b.width * (0.5 + 0.3 * Math.sin(t / 1700));
        cy = b.height * (0.5 + 0.26 * Math.sin(t / 2300 + 1));
      }
      path.push({ t: now, x: cx, y: cy });
      while (path.length > 2 && path[0].t < now - HISTORY) path.shift();

      const w = els[0].offsetWidth;
      const h = els[0].offsetHeight;
      // a steady stream while the cursor moves: spacing along the path then follows your speed
      if (now - lastEmit >= EMIT_EVERY && Math.hypot(cx - lastX, cy - lastY) >= 10) {
        lastEmit = now;
        lastX = cx;
        lastY = cy;
        const c = cs[n % cs.length];
        n += 1;
        c.born = now;
        c.rot = Math.random() * 8 - 4;
        c.el.style.zIndex = String(z++);
        head = c;
      }

      for (const c of cs) {
        if (c.born < 0) continue;
        const t = (now - c.born) / LIFE;
        if (t >= 1) {
          c.born = -1;
          c.el.style.opacity = "0";
          continue;
        }
        // the older the card, the further back along the cursor's path it is drawn
        const p = pathAt(path, now - LAG * t ** 0.9);
        const sway = Math.sin(now / 230 + c.phase) * 9 * t;
        const lift = 54 * t ** 1.4;
        const rot = c.rot * (1 - t) + Math.sin(now / 280 + c.phase) * 5 * t;
        const s = lifeScale(t);
        const flicker = 1 - 0.07 * t * (0.5 + 0.5 * Math.sin(now / 55 + c.phase * 3));
        c.el.style.transform = `translate3d(${(p.x + sway - w / 2).toFixed(1)}px,${(p.y - lift - h / 2).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
        c.el.style.opacity = (lifeOpacity(t) * flicker).toFixed(3);
        if (c.cap) {
          // only the newest card carries its name
          c.capO += ((c === head ? 1 : 0) - c.capO) * Math.min(1, dt * 12);
          c.cap.style.opacity = (c.capO * (t > 0.5 ? clamp01(1 - (t - 0.5) / 0.2) : 1)).toFixed(3);
        }
      }
    };

    window.addEventListener("pointermove", onMove);
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [heroRef]);

  return (
    <div className="pf-trail" aria-hidden>
      {Array.from({ length: POOL }, (_, i) => all[i % all.length]).map((p, i) => (
        <div
          key={i}
          className="pf-tcard"
          ref={(el) => {
            cards.current[i] = el;
          }}
        >
          <Cover p={p} />
          <span className="pf-tcap">{p.name}</span>
        </div>
      ))}
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className={`pf-hero${ready ? " is-ready" : ""}`} ref={ref}>
      <div className="pf-hero-body">
        <h1 className="pf-h">
          <span className="pf-sr">Salil Naik, frontend engineer and creative developer. </span>
          <span className="pf-hl" aria-hidden>
            <span>I build</span>
          </span>
          <span className="pf-hl pf-hl-b">
            <span>
              <RollingWord />
            </span>
          </span>
        </h1>
        <p className="pf-sub pf-rv">
          Frontend engineer and creative developer. Lead frontend at Socket, building Bungee Exchange. Goa to Dubai.
        </p>
      </div>

      <Trail heroRef={ref} />

      <div className="pf-hero-foot">
        <span className="pf-hint">Move your cursor ↘</span>
        <span className="pf-scroll">
          Selected work <b aria-hidden>↓</b>
        </span>
      </div>
    </section>
  );
}
