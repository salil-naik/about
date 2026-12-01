import { useEffect, useRef, useState, type RefObject } from "react";
import { Cover } from "./covers";
import { all } from "./data";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Each phrase borrows the colour of a project it points at. */
const phrases = [
  { t: "trading terminals", c: "#D8FF5C" },
  { t: "open-source widgets", c: "#9A8CFF" },
  { t: "interfaces for crypto", c: "#47C2B2" },
  { t: "things that should exist", c: "#FF7A4D" },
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
 * Project covers drop along the cursor's path and fade away. Each project owns one card that is
 * re-placed and replayed, so nothing is created or destroyed while you move. Without a mouse
 * (touch, or before the first move) a ghost cursor drifts through the hero and drops them itself.
 */
function Trail({ heroRef }: { heroRef: RefObject<HTMLElement | null> }) {
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const hero = heroRef.current;
    const list = cards.current.filter(Boolean) as HTMLDivElement[];
    if (!hero || !list.length) return;

    if (calm()) {
      // A still arrangement instead of motion.
      const b = hero.getBoundingClientRect();
      list.slice(0, 5).forEach((el, k) => {
        const x = b.width * (0.52 + k * 0.085);
        const y = b.height * (0.32 + (k % 2) * 0.16);
        el.style.transform = `translate3d(${x}px,${y}px,0) rotate(${k % 2 ? 5 : -6}deg)`;
        el.style.opacity = "0.95";
      });
      return;
    }

    let n = 0;
    let z = 1;
    let lastX = -1e4;
    let lastY = -1e4;
    let usingMouse = false;
    let visible = true;

    const spawn = (x: number, y: number) => {
      const el = list[n % list.length];
      n += 1;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const r = (Math.random() * 16 - 8).toFixed(1);
      el.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px,0) rotate(${r}deg)`;
      el.style.zIndex = String(z++);
      el.classList.remove("on");
      void el.offsetWidth; // restart the animation
      el.classList.add("on");
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const b = hero.getBoundingClientRect();
      if (e.clientY < b.top || e.clientY > b.bottom) return;
      usingMouse = true;
      hero.dataset.moved = "";
      const x = e.clientX - b.left;
      const y = e.clientY - b.top;
      const gap = Math.max(90, list[0].offsetWidth * 0.62);
      if (Math.hypot(x - lastX, y - lastY) > gap) {
        lastX = x;
        lastY = y;
        spawn(x, y);
      }
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(hero);

    const t0 = performance.now();
    const ghost = window.setInterval(() => {
      if (usingMouse || !visible) return;
      const t = performance.now() - t0;
      const b = hero.getBoundingClientRect();
      spawn(b.width * (0.5 + 0.3 * Math.sin(t / 1700)), b.height * (0.5 + 0.26 * Math.sin(t / 2300 + 1)));
    }, 750);

    window.addEventListener("pointermove", onMove);
    return () => {
      window.clearInterval(ghost);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [heroRef]);

  return (
    <div className="pf-trail" aria-hidden>
      {all.map((p, i) => (
        <div
          key={p.slug}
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
