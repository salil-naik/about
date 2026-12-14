import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { PenLine, Pointer, RotateCcw } from "lucide-react";
import { Phone } from "./Phone";
import { Today } from "./screens/Today";
import { Fruit } from "./Fruit";
import type { Recipe } from "./data";

const BASES: Recipe["base"][] = ["Mango", "Apple", "Pineapple", "Raspberry"];

type Demo = "idle" | "checkin" | "tuned";

// The opening of the page, told on scroll:
//   1. today's home screen, alone
//   2. its opportunities, drawn on one at a time
//   3. old on the left, redesign on the right, no markings
//   4. the redesign moves to the centre
//   5. its decisions, drawn on one at a time
// Markings follow the hand-drawn style of the Zantye story.

type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };
// Old screen: positions as fractions of the screenshot.
// New screen: measured from the live phone by selector.
type Target =
  | { pct: Pt; ring?: Box }
  | { sel: string; anchor: "left" | "right"; fy?: number; ring?: number };
type Note = { text: string; side: "left" | "right"; dy?: number } & Target;

const OLD_NOTES: Note[] = [
  {
    text: "It opens on an overview.\nToday’s drink could lead instead.",
    side: "left",
    pct: { x: 0.11, y: 0.237 },
    dy: -34,
  },
  {
    text: "Missed days show as red crosses.\nA softer mark could keep people going.",
    side: "left",
    pct: { x: 0.09, y: 0.348 },
    ring: { x: 0.09, y: 0.312, w: 0.82, h: 0.072 },
    dy: 26,
  },
  {
    text: "A streak and a percentage.\nOne clear number might land better.",
    side: "right",
    pct: { x: 0.93, y: 0.383 },
    ring: { x: 0.81, y: 0.362, w: 0.13, h: 0.044 },
    dy: -28,
  },
  {
    text: "A skipped check-in reads as 0,\nso the chart dips more than it should.",
    side: "left",
    pct: { x: 0.11, y: 0.735 },
    ring: { x: 0.11, y: 0.7, w: 0.44, h: 0.07 },
    dy: -24,
  },
  {
    text: "Ordering sits behind the “D”.\nA label would make it easier to find.",
    side: "right",
    pct: { x: 0.6, y: 0.853 },
    ring: { x: 0.4, y: 0.8, w: 0.2, h: 0.105 },
    dy: -40,
  },
];

const NEW_NOTES: Note[] = [
  {
    text: "You only check in once a day,\nso it greets you on the first open.\nNo tab, no page of its own.",
    side: "left",
    sel: ".dt-sheet-title",
    anchor: "left",
    dy: -70,
  },
  {
    text: "Today’s drink comes first,\nin its own colour,\nwith one thing to do.",
    side: "right",
    sel: ".dt-drink-card",
    anchor: "right",
    fy: 0.3,
    dy: 10,
  },
  {
    text: "“Why this drink?”\nties it back to your answers.",
    side: "left",
    sel: ".dt-drink-links .dt-link",
    anchor: "left",
    dy: -30,
  },
  {
    text: "The streak, said once,\nas good news.",
    side: "right",
    sel: ".dt-streak",
    anchor: "right",
    dy: 26,
  },
  {
    text: "A tick for every drink.\nMissed days simply\nstay blank.",
    side: "left",
    sel: ".dt-week",
    anchor: "left",
    fy: 0.7,
    dy: 30,
  },
  {
    text: "This morning’s answers,\nnext to your weekly average.",
    side: "left",
    sel: ".dt-checkin",
    anchor: "left",
    fy: 0.2,
    dy: 46,
  },
  {
    text: "Order, one tap away,\nand clearly labelled.",
    side: "right",
    sel: ".dt-dock-order",
    anchor: "right",
    ring: 6,
    dy: -118, // high enough that the arrow clears the replay button below it
  },
];

const CAPTIONS = {
  intro: { kicker: "A proposal for DrinkThis", title: "From a dashboard you check\nto a drink you look forward to." },
  old: { kicker: "01 · The home screen today", title: "Great data. Room for a clearer next step." },
  compare: { kicker: "02 · Before and after", title: "Same data, with somewhere to go." },
  next: { kicker: "03 · The redesign", title: "The morning starts with a ten-second check-in." },
  tuned: { kicker: "03 · The redesign", title: "Then today’s drink, tuned to your answers." },
  live: { kicker: "Your turn", title: "Switch the fruit. Replay the check-in." },
};
type Cap = keyof typeof CAPTIONS;

// The story runs on a continuous position t, one unit per beat:
//   0 intro · 1–5 old notes · 6–7 side by side · 8 check-in · 9–14 decisions · 15 hold
// Phones move with the scroll (scrubbed). Notes and captions switch at beats.
const OLD_FROM = 1;
const COMPARE = OLD_FROM + OLD_NOTES.length; // 6
const CHECKIN = COMPARE + 2; // 8: the side by side gets two beats
// The check-in gets three beats: the sheet rises, the four answers tap in one per
// ~half beat as you scroll, then it holds before closing into the tuned drink.
const NEW_FROM = CHECKIN + 3; // 11
const FILL_FROM = CHECKIN + 0.6;
const FILL_STEP = 0.45;
const BEATS = NEW_FROM + NEW_NOTES.length; // 16: six decisions, then a beat to rest
const BEAT_VH = 36;
const LEAD = 0.2; // a move starts this far before its beat…
const MOVE = 0.8; // …and takes this long

// Chapters for the progress rail, as story positions (in beats).
export const STORY_BEATS = BEATS;
export const STORY_STOPS: { label: string; t: number }[] = [
  { label: "Intro", t: 0 },
  { label: "Opportunities", t: OLD_FROM + 0.05 },
  { label: "Before and after", t: COMPARE + 0.9 },
  { label: "The check-in", t: CHECKIN + 0.75 },
  { label: "The redesign", t: NEW_FROM + 0.1 },
];
// The phone moves are the only places a scroll can stop half-done; when scrolling settles
// inside one, finish it in the direction you were going.
const MOVES = [COMPARE - LEAD, CHECKIN - LEAD];

/** Scroll position for a story beat. */
export function storyTop(el: HTMLElement, t: number) {
  const top = el.getBoundingClientRect().top + window.scrollY;
  return top + ((el.offsetHeight - window.innerHeight) * t) / BEATS;
}

const OLD_RATIO = 590 / 1278; // the screenshot
const NEW_RATIO = 417 / 876; // the drawn device

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

export function Story() {
  const narrow = useNarrow();
  return narrow ? <StoryMobile /> : <StoryScroll />;
}

function StoryScroll() {
  const section = useRef<HTMLElement>(null);
  const oldBox = useRef<HTMLDivElement>(null);
  const newBox = useRef<HTMLDivElement>(null);
  const vp = useViewport();
  const [run, setRun] = useState(0);
  // "Try it yourself": notes hide and the phone becomes a real, scrollable app.
  const [live, setLive] = useState(false);
  const [canTry, setCanTry] = useState(false);
  const [fruit, setFruit] = useState<Recipe["base"] | null>(null);

  // Discrete state that changes at beats; everything continuous is written straight to the DOM.
  const [cap, setCap] = useState<Cap>("intro");
  const [oldOn, setOldOn] = useState(0);
  const [newOn, setNewOn] = useState(-1); // -1 none, 0 = check-in note only, n = decisions shown
  const [demo, setDemo] = useState<Demo>("idle");
  const [filled, setFilled] = useState(0);
  const [tags, setTags] = useState(false);
  const [hint, setHint] = useState(true);
  const [sheetReady, setSheetReady] = useState(false);

  // Layout, in px, from the viewport.
  // The caption takes the top ~180px; the phone sits centred in what's left, so tall
  // screens don't leave a gap above it. 58px below for the tags and the Try button.
  const CAP = 180;
  const H = Math.min(vp.h - 250, 900);
  const oldW = H * OLD_RATIO;
  const newW = H * NEW_RATIO;
  const top = CAP + Math.max(0, (vp.h - 58 - CAP - H) / 2);
  const margin = Math.min(390, (vp.w - Math.max(oldW, newW)) / 2 - 28);
  const GAP = Math.min(120, vp.w * 0.07);
  const geo = useRef({ oldW, newW, GAP, vw: vp.w });
  geo.current = { oldW, newW, GAP, vw: vp.w };

  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    let dir = 1;
    let idle = 0;
    const settle = () => {
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const t = (span > 0 ? clamp(-r.top / span) : 0) * BEATS;
      for (const m of MOVES) {
        if (t > m + 0.02 && t < m + MOVE - 0.02) {
          const to = dir > 0 ? m + MOVE + 0.25 : m - 0.15;
          window.scrollTo({ top: storyTop(el, to), behavior: "smooth" });
          return;
        }
      }
    };
    const frame = () => {
      raf = 0;
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const t = (span > 0 ? clamp(-r.top / span) : 0) * BEATS;
      const { oldW, newW, GAP, vw } = geo.current;

      // a: old centre → side by side. b: side by side → new centre.
      const a = ease(clamp((t - (COMPARE - LEAD)) / MOVE));
      const b = ease(clamp((t - (CHECKIN - LEAD)) / MOVE));
      const oldCmp = -(GAP / 2 + oldW / 2);
      const newCmp = GAP / 2 + newW / 2;
      const oldX = a * oldCmp + b * (-(vw / 2 + oldW) - oldCmp);
      const newX = (1 - a) * (vw / 2 + newW) + a * newCmp - b * newCmp;
      if (oldBox.current) {
        oldBox.current.style.transform = `translateX(calc(-50% + ${oldX.toFixed(1)}px))`;
        oldBox.current.style.opacity = String(1 - b);
      }
      if (newBox.current) {
        newBox.current.style.transform = `translateX(calc(-50% + ${newX.toFixed(1)}px))`;
        newBox.current.style.opacity = String(Math.min(1, a * 1.4));
      }

      const moving = t >= COMPARE - LEAD;
      setOldOn(moving ? 0 : clamp((t - OLD_FROM + 1) / OLD_NOTES.length) * OLD_NOTES.length | 0);
      setTags(a > 0.95 && b < 0.05);
      setHint(t < 0.4);
      setCap(t < OLD_FROM ? "intro" : t < COMPARE - LEAD ? "old" : t < CHECKIN - LEAD ? "compare" : t < NEW_FROM ? "next" : "tuned");
      // The sheet rises once the phone is nearly centred, and closes into the tuned drink.
      setDemo(t < CHECKIN + 0.25 ? "idle" : t < NEW_FROM ? "checkin" : "tuned");
      setFilled(Math.max(0, Math.min(4, Math.floor((t - FILL_FROM) / FILL_STEP) + 1)));
      setNewOn(t < CHECKIN + 0.5 ? -1 : t < NEW_FROM ? 0 : Math.min(NEW_NOTES.length - 1, Math.floor(t - NEW_FROM) + 1));
      // Offered once the tuned drink is on screen; scrolling back above it hands the phone back to the story.
      const tryable = t >= NEW_FROM;
      setCanTry(tryable);
      if (!tryable) {
        setLive(false);
        setFruit(null);
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(frame);
      const y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
      clearTimeout(idle);
      idle = window.setTimeout(settle, 160);
    };
    frame();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
      clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    if (demo !== "checkin") {
      setSheetReady(false);
      return;
    }
    const t = setTimeout(() => setSheetReady(true), 520); // sheet transition is 0.42s
    return () => clearTimeout(t);
  }, [demo]);

  const oldVisible = OLD_NOTES.map((_, i) => i < oldOn);
  // The check-in note shows on its own; the decisions build up after it.
  // …and it waits for the sheet to finish rising, so it never shows (or measures) mid-slide.
  const newVisible = NEW_NOTES.map((_, i) => (i === 0 ? newOn === 0 && sheetReady : newOn >= i));

  return (
    <section ref={section} className={`dt-story ${live ? "is-live" : ""}`} style={{ height: `calc(100vh + ${BEATS * BEAT_VH}vh)` }}>
      <div className="dt-story-stage">
        {(Object.keys(CAPTIONS) as Cap[]).map((k) => (
          <div key={k} className={`dt-story-cap is-${k} ${(live ? "live" : cap) === k ? "is-on" : ""}`} aria-hidden={(live ? "live" : cap) !== k}>
            <p className="dt-kicker">{CAPTIONS[k].kicker}</p>
            <h1>{CAPTIONS[k].title}</h1>
          </div>
        ))}

        <div className="dt-story-phone" ref={oldBox} style={{ width: oldW, height: H, top }}>
          <div className="dt-old-frame">
            <img src="/drinkthis/before-home.jpg" alt="DrinkThis home screen today" />
          </div>
          <Marks notes={OLD_NOTES} on={oldVisible} w={oldW} h={H} margin={margin} tone="bad" />
          <span className={`dt-story-tag ${tags ? "is-on" : ""}`}>today</span>
        </div>

        <div className="dt-story-phone is-new" ref={newBox} style={{ width: newW, height: H, top, opacity: 0 }}>
          <Phone
            side={
              live && (
                <div className="dt-controls">
                  <div className="dt-fruits" role="radiogroup" aria-label="Flavour base">
                    {BASES.map((b) => (
                      <button
                        key={b}
                        role="radio"
                        aria-checked={(fruit ?? "Mango") === b}
                        className={`dt-fruit-btn ${(fruit ?? "Mango") === b ? "is-on" : ""}`}
                        onClick={() => setFruit(b)}
                        data-tip={b}
                      >
                        <Fruit base={b} size={24} />
                      </button>
                    ))}
                  </div>
                  <button
                    className="dt-replay"
                    onClick={() => setRun((n) => n + 1)}
                    aria-label="Replay the morning check-in"
                    data-tip="Replay check-in"
                  >
                    <RotateCcw size={16} strokeWidth={2.2} />
                  </button>
                </div>
              )
            }
          >
            {/* Same instance when you start trying it, so you pick up the tuned screen as it is. */}
            <Today
              key={run}
              autoCheckIn={run > 0}
              demo={live ? undefined : demo}
              demoFilled={filled}
              base={live ? fruit ?? undefined : undefined}
            />
          </Phone>
          <Marks
            notes={NEW_NOTES}
            on={live ? NEW_NOTES.map(() => false) : newVisible}
            w={newW}
            h={H}
            margin={margin}
            tone="good"
            measureIn={newBox}
            measureKey={`${newOn}-${demo}-${sheetReady}-${vp.w}-${vp.h}-${run}`}
          />
          <span className={`dt-story-tag is-good ${tags ? "is-on" : ""}`}>redesign</span>
          <button
            className={`dt-try ${canTry ? "is-on" : ""} ${live ? "is-live" : ""}`}
            onClick={() => {
              if (live) {
                setRun(0); // back to the story's own phone
                setFruit(null);
                newBox.current?.querySelector(".dt-scroll")?.scrollTo({ top: 0, behavior: "smooth" });
              }
              setLive((v) => !v);
            }}
            tabIndex={canTry ? 0 : -1}
          >
            {live ? <PenLine size={15} strokeWidth={2.2} /> : <Pointer size={15} strokeWidth={2.2} />}
            {live ? "Show notes" : "Try it yourself"}
          </button>
        </div>

        <div className={`dt-story-hint ${hint ? "is-on" : ""}`} aria-hidden>
          scroll
          <svg viewBox="0 0 24 40" width="16">
            <path d="M12 3C10 14 14 24 12 35" />
            <path d="M6 28 12 36 18 28" />
          </svg>
        </div>
      </div>
    </section>
  );
}

// Arrows, rings and handwritten notes around one phone.
function Marks({
  notes,
  on,
  w,
  h,
  margin,
  tone,
  measureIn,
  measureKey,
}: {
  notes: Note[];
  on: boolean[];
  w: number;
  h: number;
  margin: number;
  tone: "bad" | "good";
  measureIn?: RefObject<HTMLDivElement | null>;
  measureKey?: string;
}) {
  const [measured, setMeasured] = useState<({ pt: Pt; ring?: Box } | null)[]>([]);

  const measure = useCallback(() => {
    const box = measureIn?.current;
    if (!box) return;
    const b = box.getBoundingClientRect();
    // The phone is drawn scaled; convert screen px back into this box's px.
    const sx = w / b.width;
    const sy = h / b.height;
    setMeasured(
      notes.map((n) => {
        if (!("sel" in n)) return null;
        const el = box.querySelector(n.sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const left = (r.left - b.left) * sx;
        const right = (r.right - b.left) * sx;
        const y = (r.top - b.top + r.height * (n.fy ?? 0.5)) * sy;
        const pad = n.ring ?? 0;
        return {
          pt: { x: n.anchor === "left" ? left - 4 - pad : right + 4 + pad, y },
          ring: n.ring != null ? { x: left - pad, y: (r.top - b.top) * sy - pad, w: right - left + pad * 2, h: r.height * sy + pad * 2 } : undefined,
        };
      }),
    );
  }, [measureIn, notes, w, h]);

  // Measure after the phone has settled into place.
  useEffect(() => {
    if (!measureIn) return;
    measure();
    const t = setTimeout(measure, 900);
    return () => clearTimeout(t);
  }, [measure, measureIn, measureKey]);

  const GAP_L = 46;
  const GAP_R = 86; // room for the replay button beside the new phone
  return (
    <div className={`dt-marks is-${tone}`} aria-hidden={!on.some(Boolean)}>
      <svg className="dt-marks-svg" style={{ left: -margin, width: w + margin * 2, height: h }} viewBox={`${-margin} 0 ${w + margin * 2} ${h}`}>
        {notes.map((n, i) => {
          const m = "pct" in n ? { pt: { x: n.pct.x * w, y: n.pct.y * h }, ring: n.ring && { x: n.ring.x * w, y: n.ring.y * h, w: n.ring.w * w, h: n.ring.h * h } } : measured[i];
          if (!m) return null;
          const noteY = m.pt.y + (n.dy ?? -30);
          const start = { x: n.side === "left" ? -GAP_L + 8 : w + (tone === "good" ? GAP_R : GAP_L) - 8, y: noteY };
          return (
            <g key={i} className={on[i] ? "is-on" : ""}>
              {m.ring && <Ring box={m.ring} />}
              <Arrow from={start} to={m.pt} bend={n.side === "left" ? 1 : -1} delay={m.ring ? 0.35 : 0} />
            </g>
          );
        })}
      </svg>
      {notes.map((n, i) => {
        const m = "pct" in n ? { pt: { x: n.pct.x * w, y: n.pct.y * h } } : measured[i];
        if (!m) return null;
        const noteY = m.pt.y + (n.dy ?? -30);
        const gap = n.side === "left" ? GAP_L : tone === "good" ? GAP_R : GAP_L;
        return (
          <p
            key={i}
            className={`dt-note is-${n.side} ${on[i] ? "is-on" : ""}`}
            style={{
              top: noteY,
              maxWidth: margin - gap - 8,
              ...(n.side === "left" ? { right: w + gap } : { left: w + gap }),
              ["--rot" as string]: `${n.side === "left" ? -2.5 : 2}deg`,
            }}
          >
            {n.text}
          </p>
        );
      })}
    </div>
  );
}

// A loose curve from the note to the target, with a two-stroke arrowhead.
function Arrow({ from, to, bend, delay = 0 }: { from: Pt; to: Pt; bend: number; delay?: number }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const k = Math.min(60, len * 0.22) * bend;
  const c = { x: from.x + dx * 0.5 + nx * k, y: from.y + dy * 0.5 + ny * k };
  // Arrowhead follows the curve's direction as it arrives.
  const ax = to.x - c.x;
  const ay = to.y - c.y;
  const al = Math.hypot(ax, ay) || 1;
  const ux = ax / al;
  const uy = ay / al;
  const head = (a: number) => {
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    return `${to.x - 11 * (ux * cos - uy * sin)},${to.y - 11 * (ux * sin + uy * cos)}`;
  };
  return (
    <>
      <path className="dt-draw" pathLength={1} d={`M${from.x},${from.y} Q${c.x},${c.y} ${to.x},${to.y}`} style={{ transitionDelay: `${delay}s` }} />
      <path
        className="dt-draw"
        pathLength={1}
        d={`M${head(0.5)} L${to.x},${to.y} L${head(-0.5)}`}
        style={{ transitionDelay: `${delay + 0.45}s` }}
      />
    </>
  );
}

// The hand-drawn loop from the Zantye page, stretched around a box. The
// points are mapped into px here (not with an SVG transform) so the stroke
// stays an even width and the draw-in animation works.
const RING = "M30 9C70-1 150 6 152 32 154 58 60 66 22 54-4 45 2 18 40 9 70 3 110 4 124 10";
const RING_NUMS = RING.match(/-?\d+(\.\d+)?/g)!.map(Number);
function Ring({ box }: { box: Box }) {
  const px = box.w * 0.1;
  const py = box.h * 0.35;
  const sx = (box.w + px * 2) / 160;
  const sy = (box.h + py * 2) / 70;
  const p = RING_NUMS.map((n, i) => (i % 2 === 0 ? box.x - px + n * sx : box.y - py + n * sy).toFixed(1));
  const d = `M${p[0]} ${p[1]}C${p.slice(2, 8).join(" ")} ${p.slice(8, 14).join(" ")} ${p.slice(14, 20).join(" ")} ${p.slice(20, 26).join(" ")}`;
  return <path className="dt-draw" pathLength={1} d={d} />;
}

// Narrow screens: one phone pinned in the middle, one note at a time below it,
// and the hand-drawn ring on the phone showing where the note applies.
type MStep = { tone: "bad" | "good"; i: number; cap: Cap };
const M_STEPS: MStep[] = [
  ...OLD_NOTES.map((_, i) => ({ tone: "bad" as const, i, cap: "old" as Cap })),
  ...NEW_NOTES.map((_, i) => ({ tone: "good" as const, i, cap: (i === 0 ? "next" : "tuned") as Cap })),
];
const M_NEW_FROM = OLD_NOTES.length; // first step on the new phone (the check-in)
const M_STEP_VH = 45; // scroll per note; only reached by scrollbar or wheel, since touch steps one note per swipe

function StoryMobile() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const newBox = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false); // a moment on the whole screen before the first zoom
  const [leaving, setLeaving] = useState(false); // past the last note: zoom back out
  const [demo, setDemo] = useState<Demo>("idle");
  const [filled, setFilled] = useState(0);
  const [rings, setRings] = useState<(Box | null)[]>([]);

  // The stage is 100svh (Safari's smallest viewport), so measure it rather than
  // trusting innerHeight, which grows when the toolbar collapses.
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setStageSize({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The phone gets everything between the caption and the note.
  const CAP_H = 94;
  const short = stageSize.h < 600; // small iPhones with Safari's toolbars showing
  const NOTE_H = short ? 120 : 132;
  const band = { w: stageSize.w, h: Math.max(220, stageSize.h - CAP_H - NOTE_H) };
  const H = Math.min(band.h - 16, (band.w - 36) / NEW_RATIO);
  const oldW = H * OLD_RATIO;
  const newW = H * NEW_RATIO;

  // Scroll drives the story: note k rests at k steps into the section, and the
  // last step is a tail where the phone zooms out before the page moves on.
  // While the story is pinned, a swipe moves exactly one note (see below), so a
  // gentle swipe always does something and a hard flick can't skip ahead.
  const N = M_STEPS.length;
  const last = N - 1;
  useEffect(() => {
    const el = section.current;
    const st = stage.current;
    if (!el || !st) return;
    const stepPx = () => st.clientHeight * (M_STEP_VH / 100);
    const secTop = () => el.getBoundingClientRect().top + window.scrollY;
    const tNow = () => (window.scrollY - secTop()) / stepPx(); // 0 … N
    const restAt = (k: number) => secTop() + k * stepPx();

    let raf = 0;
    let idle = 0;
    let gliding = false; // a scroll we started; don't fight it
    let target = 0; // the note a run of swipes is heading to
    let prevT = tNow();
    let readyTimer = 0;
    let touching = false;
    let entry: number | null = null; // just crossed into the story: the note to stop on

    const glide = (k: number) => {
      target = Math.max(0, Math.min(last, k));
      gliding = true;
      window.scrollTo({ top: restAt(target), behavior: "smooth" });
    };

    const frame = () => {
      raf = 0;
      const t = tNow();
      const k = Math.max(0, Math.min(last, Math.round(t)));
      setStep(k);
      setLeaving(t > last + 0.25);
      if (t > -0.6 && !readyTimer) readyTimer = window.setTimeout(() => setReady(true), 650);
      // Arriving from above or below: stop on the first or last note instead of
      // sailing past it. Mid-drag, wait for the finger to lift.
      if (!gliding && prevT < 0 && t > 0.02 && t < last) entry = 0;
      else if (!gliding && prevT > last + 0.98 && t < last + 0.98 && t > 0) entry = last;
      if (entry !== null && !touching) {
        glide(entry);
        entry = null;
      }
      prevT = t;
    };
    const settle = () => {
      gliding = false;
      if (touching) return;
      const t = tNow();
      // Somewhere between notes (a scrollbar drag, a stray wheel): finish the move.
      if (t > 0.02 && t < last - 0.02 && Math.abs(t - Math.round(t)) > 0.03) glide(Math.round(t));
      else target = Math.max(0, Math.min(last, Math.round(t)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
      clearTimeout(idle);
      idle = window.setTimeout(settle, 140);
    };

    // Touch: while pinned on a note, take the swipe and turn it into one step.
    let mode: "off" | "pending" | "step" = "off";
    let startY = 0;
    let dir = 0;
    const onStart = (e: TouchEvent) => {
      touching = true;
      const t = tNow();
      mode = t > -0.02 && t < last + 0.02 ? "pending" : "off";
      startY = e.touches[0].clientY;
      dir = 0;
      if (!gliding) target = Math.max(0, Math.min(last, Math.round(t)));
    };
    const onMove = (e: TouchEvent) => {
      if (mode === "off") return;
      const dy = e.touches[0].clientY - startY;
      if (mode === "pending") {
        if (dy === 0) return;
        dir = dy < 0 ? 1 : -1; // finger up = next note
        // Past either end, hand the scroll back to the page.
        if ((dir < 0 && target === 0) || (dir > 0 && target === last)) {
          mode = "off";
          return;
        }
        mode = "step";
      }
      if (e.cancelable) e.preventDefault();
    };
    const onEnd = (e: TouchEvent) => {
      touching = false;
      if (entry !== null) {
        glide(entry);
        entry = null;
        mode = "off";
        return;
      }
      if (mode === "step" && Math.abs(e.changedTouches[0].clientY - startY) > 18) glide(target + dir);
      mode = "off";
    };

    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd, { passive: true });
    document.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      clearTimeout(readyTimer);
    };
  }, [last]);

  // The check-in plays out when you arrive on its step: the sheet rises, the answers tap in.
  useEffect(() => {
    if (step < M_NEW_FROM) {
      setDemo("idle");
      return;
    }
    if (step > M_NEW_FROM) {
      setDemo("tuned");
      return;
    }
    setDemo("idle");
    setFilled(0);
    const timers = [
      setTimeout(() => setDemo("checkin"), 350),
      ...[1, 2, 3, 4].map((n) => setTimeout(() => setFilled(n), 700 + n * 280)),
    ];
    return () => timers.forEach(clearTimeout);
  }, [step]);

  // Rings on the new phone are measured from the live screen, in the box's px
  // (dividing by the drawn size undoes any zoom).
  const measure = useCallback(() => {
    const box = newBox.current;
    if (!box) return;
    const b = box.getBoundingClientRect();
    const sx = newW / b.width;
    const sy = H / b.height;
    setRings(
      NEW_NOTES.map((n) => {
        if (!("sel" in n)) return null;
        const el = box.querySelector(n.sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const pad = n.ring ?? 3;
        return {
          x: (r.left - b.left) * sx - pad,
          y: (r.top - b.top) * sy - pad,
          w: r.width * sx + pad * 2,
          h: r.height * sy + pad * 2,
        };
      }),
    );
  }, [newW, H]);
  useEffect(() => {
    measure();
    const a = setTimeout(measure, 450);
    const b = setTimeout(measure, 1000);
    return () => (clearTimeout(a), clearTimeout(b));
  }, [measure, step, demo]);

  const cur = M_STEPS[step];
  const onNew = step >= M_NEW_FROM;
  const zoomed = ready && !leaving;
  // Old notes without their own ring get a loose one around the text they point at.
  const oldRings = OLD_NOTES.map((n) => {
    if (!("pct" in n)) return null;
    const box = n.ring ?? { x: n.pct.x - 0.02, y: n.pct.y - 0.03, w: 0.5, h: 0.06 };
    return { x: box.x * oldW, y: box.y * H, w: box.w * oldW, h: box.h * H };
  });
  const count = cur.tone === "bad" ? OLD_NOTES.length : NEW_NOTES.length;

  // Zoom so the ringed spot fills most of the width, then pan it to the middle
  // without letting the phone's edge come inside the band.
  const place = (w: number, target: Box | null | undefined) => {
    const left = (band.w - w) / 2;
    const top = (band.h - H) / 2;
    if (!target) return `translate(${left}px, ${top}px) scale(1)`;
    const s = Math.max(1.2, Math.min(1.55, (band.w * 0.86) / target.w, (band.h * 0.7) / target.h));
    const cx = target.x + target.w / 2;
    const cy = target.y + target.h / 2;
    const fitX = (lo: number, hi: number, v: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    const x = fitX(band.w - w * s, 0, band.w / 2 - s * cx);
    const y = fitX(band.h - H * s, 0, band.h / 2 - s * cy);
    return `translate(${x}px, ${y}px) scale(${s})`;
  };
  // The check-in is about the whole sheet arriving, so it stays zoomed out.
  const oldTarget = zoomed && !onNew ? oldRings[cur.i] : null;
  const newTarget = zoomed && onNew && step > M_NEW_FROM ? rings[cur.i] : null;

  return (
    <>
      <header className="dt-story-intro">
        <p className="dt-kicker">{CAPTIONS.intro.kicker}</p>
        <h1>{CAPTIONS.intro.title}</h1>
      </header>
      <section
        ref={section}
        className={`dt-story dt-story-m ${short ? "is-short" : ""}`}
        style={{ height: `calc(100svh + ${N * M_STEP_VH}svh)` }}
      >
        <div className="dt-story-stage" ref={stage}>
          {(["old", "next", "tuned"] as Cap[]).map((k) => (
            <div key={k} className={`dt-story-cap ${cur.cap === k ? "is-on" : ""}`} aria-hidden={cur.cap !== k}>
              <p className="dt-kicker">{CAPTIONS[k].kicker}</p>
              <h1>{CAPTIONS[k].title}</h1>
            </div>
          ))}

          <div className="dt-m-band" style={{ top: CAP_H, height: band.h }}>
            <div className={`dt-m-phone ${onNew ? "" : "is-on"}`} style={{ width: oldW, height: H, transform: place(oldW, oldTarget) }}>
              <div className="dt-old-frame">
                <img src="/drinkthis/before-home.jpg" alt="DrinkThis home screen today" />
              </div>
              <MobileRings rings={oldRings} on={onNew || !zoomed ? -1 : cur.i} w={oldW} h={H} tone="bad" />
            </div>

            <div ref={newBox} className={`dt-m-phone is-new ${onNew ? "is-on" : ""}`} style={{ width: newW, height: H, transform: place(newW, newTarget) }}>
              <Phone>
                <Today demo={demo} demoFilled={filled} />
              </Phone>
              <MobileRings rings={rings} on={onNew ? cur.i : -1} w={newW} h={H} tone="good" />
            </div>
          </div>

          <div className="dt-m-notes" style={{ height: NOTE_H }}>
            <p className={`dt-m-count is-${cur.tone}`}>
              {cur.tone === "bad" ? "Opportunities" : "What changed"} · {cur.i + 1} of {count}
              {step === 0 && <span className="dt-m-scroll"> · scroll ↓</span>}
            </p>
            <div className="dt-m-note-box" aria-live="polite">
              {M_STEPS.map((s, k) => {
                const n = s.tone === "bad" ? OLD_NOTES[s.i] : NEW_NOTES[s.i];
                return (
                  <p key={k} className={`dt-m-note is-${s.tone} ${k === step ? "is-on" : ""}`} aria-hidden={k !== step}>
                    {n.text.replace(/\n/g, " ")}
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// Just the rings, one at a time, drawn over a phone.
function MobileRings({ rings, on, w, h, tone }: { rings: (Box | null)[]; on: number; w: number; h: number; tone: "bad" | "good" }) {
  return (
    <div className={`dt-marks is-${tone}`} aria-hidden>
      <svg className="dt-marks-svg" style={{ left: 0, width: w, height: h }} viewBox={`0 0 ${w} ${h}`}>
        {rings.map((r, i) => (r ? <g key={i} className={i === on ? "is-on" : ""}><Ring box={r} /></g> : null))}
      </svg>
    </div>
  );
}

function useViewport() {
  const get = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [vp, setVp] = useState(get);
  useLayoutEffect(() => {
    const on = () => setVp(get());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return vp;
}

function useNarrow() {
  const q = "(max-width: 900px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setNarrow(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return narrow;
}
