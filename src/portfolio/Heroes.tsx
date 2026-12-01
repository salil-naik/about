import { useEffect, useRef, useState, type RefObject } from "react";
import { Cover, Shot } from "./covers";
import { all, type Media, type Project } from "./data";
import { useDubaiTime } from "./Chrome";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Image trail. Every time the cursor travels far enough, the next project's card is laid down:
 * it glides from the last drop point to the cursor while it scales up and its picture settles
 * inside the frame, holds for a beat, then sinks and fades. Cards are pooled and re-used, so a
 * fast sweep leaves a short, tidy run of images instead of a smear. Without a mouse (touch, or
 * before the first move) a ghost cursor drifts through the hero and lays the trail itself.
 */
/** Every still, dealt round-robin across projects so neighbouring cards never repeat a project. */
const reel: { p: Project; m?: Media }[] = (() => {
  const out: { p: Project; m?: Media }[] = [];
  const depth = Math.max(...all.map((p) => p.media?.length ?? 1));
  for (let k = 0; k < depth; k++) {
    for (const p of all) {
      if (!p.media?.length) {
        if (k === 0) out.push({ p });
      } else if (k < p.media.length) out.push({ p, m: p.media[k] });
    }
  }
  return out;
})();
const ENTER = 650; // ms
const HOLD = 450;
const EXIT = 700;
const LIFE = ENTER + HOLD + EXIT;

const easeOutExpo = (u: number) => (u >= 1 ? 1 : 1 - 2 ** (-10 * u));
const easeInCubic = (u: number) => u ** 3;
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));

type Card = {
  el: HTMLDivElement;
  img: HTMLElement | null;
  cap: HTMLElement | null;
  w: number;
  h: number;
  born: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  vx: number;
  vy: number;
  rot: number;
};

function Trail({ heroRef }: { heroRef: RefObject<HTMLElement | null> }) {
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const hero = heroRef.current;
    const els = cards.current.filter(Boolean) as HTMLDivElement[];
    if (!hero || !els.length) return;

    if (calm()) {
      // A still arrangement instead of motion.
      const b = hero.getBoundingClientRect();
      const w = els[0].offsetWidth;
      els.slice(0, 4).forEach((el, k) => {
        const x = b.width * (0.5 + k * 0.11) - w / 2;
        const y = b.height * (0.2 + (k % 2) * 0.12);
        el.style.transform = `translate3d(${x}px,${y}px,0) rotate(${k % 2 ? 3 : -3}deg)`;
        el.style.opacity = "1";
      });
      return;
    }

    els.forEach((el) => el.querySelectorAll("svg").forEach((s) => s.pauseAnimations?.()));

    const cs: Card[] = els.map((el) => ({
      el,
      img: el.querySelector<HTMLElement>(".pf-shot img, .pf-cv"),
      cap: el.querySelector<HTMLElement>(".pf-tcap"),
      w: 0,
      h: 0,
      born: -1,
      x0: 0,
      y0: 0,
      x1: 0,
      y1: 0,
      vx: 0,
      vy: 0,
      rot: 0,
    }));
    let cx = 0;
    let cy = 0;
    let lastX = NaN;
    let lastY = NaN;
    let n = 0;
    let z = 1;
    let head: Card | null = null;
    let usingMouse = false;
    let visible = true;
    let id = 0;
    const t0 = performance.now();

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
    const head1 = hero.querySelector<HTMLElement>(".pf-h");

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      if (!visible) return;

      const b = hero.getBoundingClientRect();
      if (!usingMouse) {
        // drift through the open space above the headline
        const t = now - t0 + 1800;
        const room = head1?.offsetTop ?? b.height * 0.6;
        cx = b.width * (0.6 + 0.28 * Math.sin(t / 2100));
        cy = room * (0.58 + 0.2 * Math.sin(t / 1500 + 0.6));
      }
      const gap = Math.max(80, Math.min(150, b.width * 0.085));

      if (Number.isNaN(lastX)) {
        lastX = cx;
        lastY = cy;
      }
      const dist = Math.hypot(cx - lastX, cy - lastY);
      if (dist >= gap) {
        const c = cs[n % cs.length];
        n += 1;
        c.born = now;
        c.w = c.el.offsetWidth;
        c.h = c.el.offsetHeight;
        c.x0 = lastX;
        c.y0 = lastY;
        c.x1 = cx;
        c.y1 = cy;
        c.vx = (cx - lastX) / dist;
        c.vy = (cy - lastY) / dist;
        c.rot = Math.random() * 6 - 3;
        c.el.style.zIndex = String(z++);
        head = c;
        lastX = cx;
        lastY = cy;
      }

      for (const c of cs) {
        if (c.born < 0) continue;
        const age = now - c.born;
        if (age >= LIFE) {
          c.born = -1;
          c.el.style.opacity = "0";
          continue;
        }
        const a = easeOutExpo(clamp01(age / ENTER));
        const out = easeInCubic(clamp01((age - ENTER - HOLD) / EXIT));
        const x = c.x0 + (c.x1 - c.x0) * a + c.vx * 40 * out;
        const y = c.y0 + (c.y1 - c.y0) * a + c.vy * 40 * out + 36 * out;
        const s = (0.55 + 0.45 * a) * (1 - 0.35 * out);
        c.el.style.transform = `translate3d(${(x - c.w / 2).toFixed(1)}px,${(y - c.h / 2).toFixed(1)}px,0) rotate(${(c.rot * (1 - a * 0.5)).toFixed(2)}deg) scale(${s.toFixed(3)})`;
        c.el.style.opacity = (clamp01(age / 160) * (1 - out)).toFixed(3);
        if (c.img) c.img.style.transform = `scale(${(1.35 - 0.35 * a).toFixed(3)})`;
        if (c.cap) c.cap.style.opacity = c === head && out === 0 ? String(a) : "0";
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
      {reel.map(({ p, m }, i) => (
        <div
          key={i}
          className="pf-tcard"
          data-portrait={m?.portrait ? "" : undefined}
          ref={(el) => {
            cards.current[i] = el;
          }}
        >
          <span className="pf-tframe" style={{ background: p.tone }}>
            {m ? <Shot m={m} eager /> : <Cover p={p} />}
          </span>
          <span className="pf-tcap">{p.name}</span>
        </div>
      ))}
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const time = useDubaiTime();

  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className={`pf-hero${ready ? " is-ready" : ""}`} ref={ref}>
      <div className="pf-hero-top">
        <p className="pf-hero-role">
          <span>Product engineer</span>
          <span>&amp; creative developer</span>
        </p>
        <span className="pf-hint">Move your cursor ↘</span>
      </div>

      <h1 className="pf-h">
        <span className="pf-sr">Salil Naik, product engineer and creative developer. I love building things worth building.</span>
        <span className="pf-hl" aria-hidden>
          <span>I love building things</span>
        </span>
        <span className="pf-hl pf-hl-b" aria-hidden>
          <span>
            <em>worth building.</em>
          </span>
        </span>
      </h1>

      <Trail heroRef={ref} />

      <dl className="pf-hero-meta">
        <div>
          <dt>Now</dt>
          <dd>Lead frontend at Socket, shaping Bungee Exchange.</dd>
        </div>
        <div>
          <dt>Based</dt>
          <dd>
            Dubai, by way of Goa · <span className="pf-tnum">{time}</span>
          </dd>
        </div>
        <div className="pf-hero-scroll">
          <dt>Index</dt>
          <dd>
            <a href="#work">
              Selected work <b aria-hidden>↓</b>
            </a>
          </dd>
        </div>
      </dl>
    </section>
  );
}
